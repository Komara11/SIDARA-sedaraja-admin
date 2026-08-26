"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2, Save, RefreshCw, CheckCircle2 } from "lucide-react";
import * as XLSX from "xlsx";
import type { DemografiData } from "@/lib/data";

export default function DemografiPage() {
  const [data, setData] = useState<DemografiData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [activeTab, setActiveTab] = useState<"umum" | "usia" | "pendidikan" | "pekerjaan">("umum");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch("/api/demografi");
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (error) {
      console.error("Gagal memuat data demografi");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!data) return;
    setSaving(true);
    try {
      const res = await fetch("/api/demografi", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        setToastMsg("Data Demografi berhasil disimpan!");
        setTimeout(() => setToastMsg(""), 3000);
      } else {
        throw new Error("Gagal menyimpan");
      }
    } catch (error) {
      console.error("Gagal menyimpan data");
    } finally {
      setSaving(false);
    }
  };

  const addArrayItem = (key: 'usia' | 'pendidikan' | 'pekerjaan') => {
    if (!data) return;
    setData({
      ...data,
      [key]: [...data[key], { name: "", value: 0, fill: "#3b82f6" }]
    });
  };

  const removeArrayItem = (key: 'usia' | 'pendidikan' | 'pekerjaan', index: number) => {
    if (!data) return;
    const newData = { ...data };
    newData[key].splice(index, 1);
    setData(newData);
  };

  const updateArrayItem = (key: 'usia' | 'pendidikan' | 'pekerjaan', index: number, field: string, value: any) => {
    if (!data) return;
    const newData = { ...data };
    (newData[key][index] as any)[field] = field === "value" ? Number(value) : value;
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
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const rows = XLSX.utils.sheet_to_json(ws);
        
        let total = 0;
        let lakiLaki = 0;
        let perempuan = 0;
        const kkSet = new Set<string>();
        
        const usiaCounts = {
          "0-1 Tahun": 0,
          "1-4 Tahun": 0,
          "5-14 Tahun": 0,
          "15-39 Tahun": 0,
          "40-64 Tahun": 0,
          "65+ Tahun": 0
        };

        const pddkCounts: Record<string, number> = {};
        const pekerjCounts: Record<string, number> = {};

        rows.forEach((row: any) => {
          if (row.STATUS_PINDAH_MATI !== 0 && row.STATUS_PINDAH_MATI !== "0" && row.STATUS_PINDAH_MATI !== undefined) return;
          
          total++;
          
          if (row.JENIS_KLMIN == 1) lakiLaki++;
          else if (row.JENIS_KLMIN == 2) perempuan++;
          
          if (row.NO_KK) kkSet.add(String(row.NO_KK));
          
          if (row.TGL_LHR) {
            let birthDate;
            if (typeof row.TGL_LHR === 'number') {
              birthDate = new Date(Math.round((row.TGL_LHR - 25569) * 86400 * 1000));
            } else {
              birthDate = new Date(row.TGL_LHR);
            }
            if (!isNaN(birthDate.getTime())) {
              const ageDifMs = Date.now() - birthDate.getTime();
              const ageDate = new Date(ageDifMs); 
              const age = Math.abs(ageDate.getUTCFullYear() - 1970);
              
              if (age <= 1) usiaCounts["0-1 Tahun"]++;
              else if (age <= 4) usiaCounts["1-4 Tahun"]++;
              else if (age <= 14) usiaCounts["5-14 Tahun"]++;
              else if (age <= 39) usiaCounts["15-39 Tahun"]++;
              else if (age <= 64) usiaCounts["40-64 Tahun"]++;
              else usiaCounts["65+ Tahun"]++;
            }
          }
          
          if (row.PDDK_AKHIR) {
            pddkCounts[row.PDDK_AKHIR] = (pddkCounts[row.PDDK_AKHIR] || 0) + 1;
          }
          if (row.PEKERJAAN) {
            pekerjCounts[row.PEKERJAAN] = (pekerjCounts[row.PEKERJAAN] || 0) + 1;
          }
        });
        
        const newUsia = [
          { name: "0-1 Tahun", value: usiaCounts["0-1 Tahun"], fill: "#10b981" },
          { name: "1-4 Tahun", value: usiaCounts["1-4 Tahun"], fill: "#0ea5e9" },
          { name: "5-14 Tahun", value: usiaCounts["5-14 Tahun"], fill: "#8b5cf6" },
          { name: "15-39 Tahun", value: usiaCounts["15-39 Tahun"], fill: "#f43f5e" },
          { name: "40-64 Tahun", value: usiaCounts["40-64 Tahun"], fill: "#f59e0b" },
          { name: "65+ Tahun", value: usiaCounts["65+ Tahun"], fill: "#64748b" }
        ];

        const colors = ["#10b981", "#0ea5e9", "#8b5cf6", "#f43f5e", "#f59e0b", "#64748b", "#3b82f6", "#14b8a6", "#ec4899", "#84cc16"];
        
        const newPendidikan = Object.entries(pddkCounts)
          .sort((a,b) => b[1] - a[1])
          .map(([name, value], idx) => ({ name, value, fill: colors[idx % colors.length] }));
          
        const newPekerjaan = Object.entries(pekerjCounts)
          .sort((a,b) => b[1] - a[1])
          .slice(0, 15)
          .map(([name, value], idx) => ({ name, value, fill: colors[idx % colors.length] }));

        setData({
          total,
          lakiLaki,
          perempuan,
          kk: kkSet.size,
          usia: newUsia,
          pendidikan: newPendidikan,
          pekerjaan: newPekerjaan
        });
        
        setToastMsg("Berhasil ekstrak data. Jangan lupa klik Simpan.");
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

  const renderArrayEditor = (key: 'usia' | 'pendidikan' | 'pekerjaan', title: string) => (
    <div className="space-y-4 pt-4 animate-in fade-in">
      <div className="flex items-center justify-between border-b border-surface-variant/30 pb-4">
        <h3 className="font-title-md text-xl font-bold text-on-surface">{title}</h3>
        <Button size="sm" variant="outline" onClick={() => addArrayItem(key)} className="rounded-md">
          <Plus className="w-4 h-4 mr-2" /> Tambah Kategori
        </Button>
      </div>
      <div className="space-y-3">
        {data[key].map((item, idx) => (
          <div key={idx} className="flex gap-3 items-center bg-surface-bright p-3 rounded-md border border-surface-variant/30">
            <div className="flex-1 space-y-2">
              <Input 
                placeholder="Nama Kategori (cth: 0-5 Tahun)" 
                value={item.name} 
                onChange={(e) => updateArrayItem(key, idx, 'name', e.target.value)} 
              />
              <div className="flex gap-2">
                <Input 
                  type="number" 
                  placeholder="Jumlah Orang" 
                  value={item.value} 
                  onChange={(e) => updateArrayItem(key, idx, 'value', e.target.value)} 
                />
                <Input 
                  type="color" 
                  value={item.fill} 
                  onChange={(e) => updateArrayItem(key, idx, 'fill', e.target.value)} 
                  className="w-14 p-1 h-10"
                />
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={() => removeArrayItem(key, idx)} className="text-red-500 hover:text-red-700 hover:bg-red-50">
              <Trash2 className="w-5 h-5" />
            </Button>
          </div>
        ))}
        {data[key].length === 0 && (
          <p className="text-center text-sm text-on-surface-variant py-4">Belum ada data {title.toLowerCase()}</p>
        )}
      </div>
    </div>
  );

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
          <h1 className="font-display-md text-3xl font-bold tracking-tight text-on-surface">Data Demografi</h1>
          <p className="font-body-md text-on-surface-variant mt-2">Kelola data kependudukan dan statistik warga desa.</p>
        </div>
        <div className="flex gap-3 items-center">
          <input type="file" accept=".xlsx, .csv" onChange={handleImportExcel} className="hidden" id="import-excel" />
          <Button variant="outline" className="rounded-full px-6 h-12 shadow-sm" onClick={() => document.getElementById('import-excel')?.click()}>
            <span className="material-symbols-outlined mr-2">upload_file</span>
            Import Excel
          </Button>
          <Button 
            onClick={handleSave} 
            disabled={saving}
            className="rounded-full px-8 h-12 shadow-xl shadow-primary/30"
          >
            {saving ? <RefreshCw className="w-5 h-5 mr-2 animate-spin" /> : <Save className="w-5 h-5 mr-2" />}
            Simpan Perubahan
          </Button>
        </div>
      </div>

      <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-surface-variant/50 shadow-2xl shadow-surface-variant/30">
        
        {/* Navigation Tabs */}
        <div className="flex overflow-x-auto hide-scrollbar gap-2 mb-8 pb-2">
          {[
            { id: "umum", label: "Statistik Umum" },
            { id: "usia", label: "Kelompok Usia" },
            { id: "pendidikan", label: "Pendidikan" },
            { id: "pekerjaan", label: "Pekerjaan" }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-6 py-3 rounded-md font-title-md text-sm font-semibold transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? "bg-primary text-white shadow-lg shadow-primary/30"
                  : "bg-surface-bright text-on-surface-variant hover:bg-surface-variant/30"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "umum" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 animate-in fade-in">
            <div className="space-y-2">
              <label className="font-title-md text-sm font-semibold text-on-surface">Total Penduduk</label>
              <Input 
                type="number"
                value={data.total}
                onChange={(e) => setData({ ...data, total: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <label className="font-title-md text-sm font-semibold text-on-surface">Total Kepala Keluarga (KK)</label>
              <Input 
                type="number"
                value={data.kk}
                onChange={(e) => setData({ ...data, kk: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <label className="font-title-md text-sm font-semibold text-on-surface">Laki-Laki</label>
              <Input 
                type="number"
                value={data.lakiLaki}
                onChange={(e) => setData({ ...data, lakiLaki: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <label className="font-title-md text-sm font-semibold text-on-surface">Perempuan</label>
              <Input 
                type="number"
                value={data.perempuan}
                onChange={(e) => setData({ ...data, perempuan: Number(e.target.value) })}
              />
            </div>
          </div>
        )}

        {activeTab === "usia" && renderArrayEditor("usia", "Kelompok Usia")}
        {activeTab === "pendidikan" && renderArrayEditor("pendidikan", "Tingkat Pendidikan")}
        {activeTab === "pekerjaan" && renderArrayEditor("pekerjaan", "Jenis Pekerjaan")}

      </div>
    </div>
  );
}
