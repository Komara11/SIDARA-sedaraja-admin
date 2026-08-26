"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2, Save, RefreshCw, CheckCircle2, Edit, X } from "lucide-react";
import * as XLSX from "xlsx";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

import type { TransparansiData } from "@/lib/data";

export default function TransparansiPage() {
  const [data, setData] = useState<TransparansiData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch("/api/transparansi");
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (error) {
      console.error("Gagal memuat data transparansi");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!data) return;
    setSaving(true);
    try {
      const res = await fetch("/api/transparansi", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        setToastMsg("Data APBDes berhasil disimpan!");
        setTimeout(() => setToastMsg(""), 3000);
      } else {
        throw new Error("Gagal menyimpan");
      }
    } catch (error) {
      console.error("Gagal menyimpan data");
    } finally {
      setSaving(false);
      setIsEditing(false);
    }
  };

  const addPendapatan = () => {
    if (!data) return;
    setData({
      ...data,
      pendapatan: [...data.pendapatan, { name: "", amount: 0, fill: "#10b981" }]
    });
  };

  const removePendapatan = (index: number) => {
    if (!data) return;
    const newData = { ...data };
    newData.pendapatan.splice(index, 1);
    setData(newData);
  };

  const updatePendapatan = (index: number, field: string, value: any) => {
    if (!data) return;
    const newData = { ...data };
    (newData.pendapatan[index] as any)[field] = field === "amount" ? Number(value) : value;
    setData(newData);
  };

  const addBelanja = () => {
    if (!data) return;
    setData({
      ...data,
      belanja: [...data.belanja, { name: "", amount: 0, fill: "#f43f5e" }]
    });
  };

  const removeBelanja = (index: number) => {
    if (!data) return;
    const newData = { ...data };
    newData.belanja.splice(index, 1);
    setData(newData);
  };

  const updateBelanja = (index: number, field: string, value: any) => {
    if (!data) return;
    const newData = { ...data };
    (newData.belanja[index] as any)[field] = field === "amount" ? Number(value) : value;
    setData(newData);
  };

  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setToastMsg("Memproses file Excel...");
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0]; // Assume first sheet is APBDes
        const ws = wb.Sheets[wsname];
        const rows = XLSX.utils.sheet_to_json(ws);
        
        const colors = ["#10b981", "#0ea5e9", "#8b5cf6", "#f43f5e", "#f59e0b", "#64748b", "#3b82f6", "#14b8a6", "#ec4899", "#84cc16"];
        
        const newPendapatan: { name: string; amount: number; fill: string }[] = [];
        const newBelanja: { name: string; amount: number; fill: string }[] = [];
        
        let pCount = 0;
        let bCount = 0;

        rows.forEach((row: any) => {
          const tipe = (row.Tipe || "").toString().trim().toLowerCase();
          const name = row.Uraian || row.Nama || "";
          let amount = Number(row.Anggaran || 0);
          
          if (amount > 1000000) {
            amount = Math.round(amount / 1000000); // Convert to Juta if it's large
          }

          if (tipe === "pendapatan") {
            newPendapatan.push({ name, amount, fill: colors[pCount % colors.length] });
            pCount++;
          } else if (tipe === "belanja") {
            newBelanja.push({ name, amount, fill: colors[(bCount + 3) % colors.length] });
            bCount++;
          }
        });

        if (data) {
          setData({
            ...data,
            pendapatan: newPendapatan,
            belanja: newBelanja
          });
        }
        
        setToastMsg("Berhasil ekstrak data. Jangan lupa klik Simpan Perubahan.");
        setTimeout(() => setToastMsg(""), 4000);
      } catch (err) {
        console.error("Error parsing excel", err);
        setToastMsg("Gagal memproses file Excel.");
        setTimeout(() => setToastMsg(""), 3000);
      }
    };
    reader.readAsBinaryString(file);
    e.target.value = '';
  };

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <RefreshCw className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  const totalPendapatan = data.pendapatan.reduce((a, b) => a + b.amount, 0);
  const totalBelanja = data.belanja.reduce((a, b) => a + b.amount, 0);

  const formatRp = (angka: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka * 1000000);
  };

  if (isEditing) {
    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
        <div className="flex items-center justify-between">
          <h2 className="font-display-lg text-3xl font-bold tracking-tight text-on-surface">Kelola Data APBDes</h2>
          <Button variant="ghost" onClick={() => setIsEditing(false)} className="rounded-full w-12 h-12 bg-surface-bright border border-surface-variant/50 hover:bg-surface-variant/20">
            <X className="w-5 h-5 text-on-surface-variant" />
          </Button>
        </div>

        <Card className="bg-white border border-surface-variant/50 shadow-sm rounded-md overflow-hidden">
          <CardHeader className="bg-surface-bright/50 border-b border-surface-variant/50 px-8 py-6">
            <CardTitle className="font-title-md text-xl">Formulir Anggaran</CardTitle>
            <CardDescription className="font-body-md text-on-surface-variant">
              Masukkan nominal dalam satuan Juta Rupiah (contoh: isi 1475 untuk Rp 1.475.000.000).
            </CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-10">
            <div>
              <label className="block text-sm text-on-surface-variant mb-2">Tahun Anggaran</label>
              <Input 
                type="number"
                value={data.tahun}
                onChange={(e) => setData({ ...data, tahun: Number(e.target.value) })}
                className="h-12 rounded-md bg-surface-bright border-surface-variant/50 w-full md:w-1/3"
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-surface-variant/30 pb-2">
                <h3 className="font-title-md text-[16px] font-bold text-on-surface">Sumber Pendapatan</h3>
                <Button size="sm" variant="outline" onClick={addPendapatan} className="rounded-md h-9">
                  <Plus className="w-4 h-4 mr-1" /> Tambah Pendapatan
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.pendapatan.map((item, idx) => (
                  <div key={idx} className="flex flex-col gap-3 bg-surface-container-low p-4 rounded-md border border-surface-variant/30">
                    <div className="flex justify-between items-center">
                      <span className="font-label-sm text-on-surface-variant font-bold">Item #{idx + 1}</span>
                      <Button variant="ghost" size="icon" onClick={() => removePendapatan(idx)} className="text-error hover:text-error hover:bg-error/10 w-8 h-8 rounded-lg">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    <Input 
                      placeholder="Nama Sumber (cth: Dana Desa)" 
                      value={item.name} 
                      onChange={(e) => updatePendapatan(idx, 'name', e.target.value)}
                      className="bg-white rounded-md h-12"
                    />
                    <div className="flex gap-3 items-center">
                      <div className="relative flex-1">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 font-label-sm text-on-surface-variant">Rp</span>
                        <Input 
                          type="number" 
                          placeholder="Jumlah (Juta Rp)" 
                          value={item.amount} 
                          onChange={(e) => updatePendapatan(idx, 'amount', e.target.value)}
                          className="bg-white rounded-md h-12 pl-10"
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 font-label-sm text-on-surface-variant">Juta</span>
                      </div>
                      <Input 
                        type="color" 
                        value={item.fill} 
                        onChange={(e) => updatePendapatan(idx, 'fill', e.target.value)} 
                        className="w-14 p-1 h-12 rounded-md bg-white cursor-pointer"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-surface-variant/30 pb-2">
                <h3 className="font-title-md text-[16px] font-bold text-on-surface">Pos Belanja</h3>
                <Button size="sm" variant="outline" onClick={addBelanja} className="rounded-md h-9">
                  <Plus className="w-4 h-4 mr-1" /> Tambah Belanja
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.belanja.map((item, idx) => (
                  <div key={idx} className="flex flex-col gap-3 bg-surface-container-low p-4 rounded-md border border-surface-variant/30">
                    <div className="flex justify-between items-center">
                      <span className="font-label-sm text-on-surface-variant font-bold">Item #{idx + 1}</span>
                      <Button variant="ghost" size="icon" onClick={() => removeBelanja(idx)} className="text-error hover:text-error hover:bg-error/10 w-8 h-8 rounded-lg">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    <Input 
                      placeholder="Nama Belanja (cth: Pembangunan)" 
                      value={item.name} 
                      onChange={(e) => updateBelanja(idx, 'name', e.target.value)}
                      className="bg-white rounded-md h-12"
                    />
                    <div className="flex gap-3 items-center">
                      <div className="relative flex-1">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 font-label-sm text-on-surface-variant">Rp</span>
                        <Input 
                          type="number" 
                          placeholder="Jumlah (Juta Rp)" 
                          value={item.amount} 
                          onChange={(e) => updateBelanja(idx, 'amount', e.target.value)}
                          className="bg-white rounded-md h-12 pl-10"
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 font-label-sm text-on-surface-variant">Juta</span>
                      </div>
                      <Input 
                        type="color" 
                        value={item.fill} 
                        onChange={(e) => updateBelanja(idx, 'fill', e.target.value)} 
                        className="w-14 p-1 h-12 rounded-md bg-white cursor-pointer"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t border-surface-variant/50">
              <Button onClick={() => setIsEditing(false)} variant="outline" className="h-12 px-6 rounded-md font-title-md">Batal</Button>
              <Button onClick={handleSave} disabled={saving} className="h-12 px-8 rounded-md bg-primary text-white font-title-md">
                {saving ? <RefreshCw className="w-5 h-5 mr-2 animate-spin" /> : <Save className="w-5 h-5 mr-2" />}
                Simpan Perubahan
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20 relative">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-emerald-500 text-white px-6 py-3 rounded-full shadow-lg shadow-emerald-500/20 font-title-sm font-semibold animate-in fade-in slide-in-from-bottom-5">
          <CheckCircle2 className="w-5 h-5" /> {toastMsg}
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 md:p-8 rounded-[2rem] border border-surface-variant/50 shadow-2xl shadow-surface-variant/30">
        <div>
          <h1 className="font-display-md text-3xl font-bold tracking-tight text-on-surface">Transparansi APBDes</h1>
          <p className="font-body-md text-on-surface-variant mt-2">Data Anggaran Pendapatan dan Belanja Desa Tahun {data.tahun}</p>
        </div>
        <div className="flex gap-3 items-center">
          <input type="file" accept=".xlsx, .csv" onChange={handleImportExcel} className="hidden" id="import-excel-apbdes" />
          <Button variant="outline" className="rounded-full px-6 h-12 shadow-sm" onClick={() => document.getElementById('import-excel-apbdes')?.click()}>
            <span className="material-symbols-outlined mr-2">upload_file</span>
            Import Template
          </Button>
          <Button 
            onClick={() => setIsEditing(true)} 
            className="rounded-full px-8 h-12 shadow-xl shadow-primary/30"
          >
            <Edit className="w-5 h-5 mr-2" />
            Edit Data APBDes
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-surface-variant/50 shadow-sm transition-shadow hover:shadow-lg">
          <div className="mb-6 pb-6 border-b border-surface-variant/30">
            <h3 className="font-display-lg text-2xl text-on-surface">Pendapatan Desa</h3>
            <p className="text-3xl text-primary font-bold mt-2 tracking-tight">{formatRp(totalPendapatan)}</p>
          </div>
          <div className="space-y-4">
            {data.pendapatan.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center bg-surface-bright/30 p-4 rounded-md border border-surface-variant/30 hover:border-surface-variant/60 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 shadow-sm" style={{ backgroundColor: item.fill + '20' }}>
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.fill }}></div>
                  </div>
                  <span className="font-medium text-sm text-on-surface font-semibold">{item.name}</span>
                </div>
                <span className="font-medium text-sm text-on-surface-variant">{formatRp(item.amount)}</span>
              </div>
            ))}
            {data.pendapatan.length === 0 && <p className="text-on-surface-variant text-center py-4">Belum ada data pendapatan.</p>}
          </div>
        </div>

        <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-surface-variant/50 shadow-sm transition-shadow hover:shadow-lg">
          <div className="mb-6 pb-6 border-b border-surface-variant/30">
            <h3 className="font-display-lg text-2xl text-on-surface">Belanja Desa</h3>
            <p className="text-3xl text-error font-bold mt-2 tracking-tight">{formatRp(totalBelanja)}</p>
          </div>
          <div className="space-y-4">
            {data.belanja.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center bg-surface-bright/30 p-4 rounded-md border border-surface-variant/30 hover:border-surface-variant/60 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 shadow-sm" style={{ backgroundColor: item.fill + '20' }}>
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.fill }}></div>
                  </div>
                  <span className="font-medium text-sm text-on-surface font-semibold">{item.name}</span>
                </div>
                <span className="font-medium text-sm text-on-surface-variant">{formatRp(item.amount)}</span>
              </div>
            ))}
            {data.belanja.length === 0 && <p className="text-on-surface-variant text-center py-4">Belum ada data belanja.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
