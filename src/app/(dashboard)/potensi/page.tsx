"use client"

import { useEffect, useState } from "react"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import * as mammoth from "mammoth"

interface PotensiItem {
  id: string; name: string; category: string; image: string;
  metrics: { label: string; value: string }[]; status: string; description: string;
}

const categories = ["Pertanian", "Perikanan", "UMKM", "Wisata", "Perkebunan", "Peternakan"]
const statuses = ["Tersedia", "Masa Panen", "Masa Tanam", "Buka", "Tutup", "Habis"]

export default function PotensiPage() {
  const [data, setData] = useState<PotensiItem[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState<PotensiItem | null>(null)
  const [uploading, setUploading] = useState(false)
  const [search, setSearch] = useState("")
  const [form, setForm] = useState({ name: "", category: "Pertanian", image: "", status: "Tersedia", description: "", metrics: [{ label: "", value: "" }] })

  const fetchData = () => { fetch("/api/potensi").then(r => r.json()).then(d => { setData(d); setLoading(false) }).catch(() => setLoading(false)) }
  useEffect(() => { fetchData() }, [])

  const resetForm = () => { setForm({ name: "", category: "Pertanian", image: "", status: "Tersedia", description: "", metrics: [{ label: "", value: "" }] }); setEditItem(null); setShowForm(false) }

  const handleSubmit = async () => {
    if (editItem) { await fetch(`/api/potensi/${editItem.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) }) }
    else { await fetch("/api/potensi", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) }) }
    resetForm(); fetchData()
  }

  const handleEdit = (item: PotensiItem) => { setEditItem(item); setForm({ name: item.name, category: item.category, image: item.image, status: item.status, description: item.description, metrics: item.metrics.length > 0 ? item.metrics : [{ label: "", value: "" }] }); setShowForm(true) }
  const handleDelete = async (id: string) => { if (!confirm("Hapus potensi ini?")) return; await fetch(`/api/potensi/${id}`, { method: "DELETE" }); fetchData() }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return; setUploading(true);
    const formData = new FormData(); formData.append('file', file);
    try { const res = await fetch('/api/upload', { method: 'POST', body: formData }); const data = await res.json(); if (data.url) setForm(prev => ({ ...prev, image: data.url })); else alert(data.error || 'Gagal'); } catch { alert('Gagal'); } finally { setUploading(false); }
  }

  const handleImportWord = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      const arrayBuffer = evt.target?.result as ArrayBuffer;
      try {
        const result = await mammoth.extractRawText({ arrayBuffer });
        const text = result.value.toLowerCase();
        
        let extractedName = "";
        let extractedCategory = "Pertanian";
        let extractedMetrics = [{ label: "", value: "" }];

        if (text.includes("padi") || text.includes("legowo")) {
          extractedName = "Padi Sawah (Ekstrak)";
          extractedCategory = "Pertanian";
          const prodMatch = text.match(/menjadi (\d+,\d+\s*ton\/ha)/);
          if (prodMatch) extractedMetrics = [{ label: "Target Produksi", value: prodMatch[1] }];
        } else if (text.includes("jagung")) {
          extractedName = "Jagung (Ekstrak)";
          extractedCategory = "Pertanian";
        } else if (text.includes("domba")) {
          extractedName = "Ternak Domba (Ekstrak)";
          extractedCategory = "Peternakan";
        } else if (text.includes("ayam buras")) {
          extractedName = "Ayam Buras (Ekstrak)";
          extractedCategory = "Peternakan";
        } else if (text.includes("ubi kayu") || text.includes("singkong")) {
          extractedName = "Ubi Kayu (Ekstrak)";
          extractedCategory = "Pertanian";
        } else {
          extractedName = "Potensi Baru (Ekstrak)";
          extractedCategory = "Pertanian";
        }

        setForm({
          ...form,
          name: extractedName,
          category: extractedCategory,
          metrics: extractedMetrics
        });
        setShowForm(true);
        alert("Berhasil mengekstrak kata kunci! Silakan lengkapi formulir.");
      } catch (err) {
        console.error("Error reading Word file:", err);
        alert("Gagal membaca file Word. Pastikan format file .docx");
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  }

  const addMetric = () => setForm(prev => ({ ...prev, metrics: [...prev.metrics, { label: "", value: "" }] }))
  const removeMetric = (idx: number) => setForm(prev => ({ ...prev, metrics: prev.metrics.filter((_, i) => i !== idx) }))
  const updateMetric = (idx: number, field: 'label' | 'value', val: string) => { setForm(prev => ({ ...prev, metrics: prev.metrics.map((m, i) => i === idx ? { ...m, [field]: val } : m) })) }

  const statusBadge = (s: string) => {
    if (s === "Buka" || s === "Tersedia" || s === "Masa Panen") return "bg-primary/10 text-primary border-primary/20"
    return "bg-secondary/10 text-secondary border-secondary/20"
  }

  const filtered = data.filter(d => d.name.toLowerCase().includes(search.toLowerCase()) || d.category.toLowerCase().includes(search.toLowerCase()))

  if (loading) return <div className="flex items-center justify-center h-full"><span className="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span></div>

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Potensi <span className="text-primary">Desa.</span></h2>
          <p className="text-sm text-muted-foreground mt-1">Kelola data potensi unggulan dan komoditas desa.</p>
        </div>
        <div className="flex gap-2">
          <input type="file" accept=".docx" onChange={handleImportWord} className="hidden" id="import-word-potensi" />
          <Button variant="outline" className="h-9 px-4 rounded-md shadow-sm" onClick={() => document.getElementById('import-word-potensi')?.click()}>
            <span className="material-symbols-outlined mr-2 text-[18px]">upload_file</span>Import Word
          </Button>
          <Button onClick={() => { resetForm(); setShowForm(true) }} className="bg-primary hover:bg-primary-container text-white font-medium text-sm rounded-md h-9 px-4 shadow-sm transition-all active:scale-95 group">
            <span className="material-symbols-outlined mr-2 text-[18px] group-hover:-translate-y-1 transition-transform">add_circle</span>Tambah Potensi
          </Button>
        </div>
      </div>

      {showForm ? (
        <div className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
          <div className="p-6 border-b border-surface-variant/50 bg-surface-container-low">
            <h3 className="font-display-lg text-xl text-on-surface">{editItem ? "Edit Potensi" : "Tambah Potensi Baru"}</h3>
            <p className="font-body-md text-on-surface-variant mt-1">Kelola informasi komoditas dan potensi wisata.</p>
          </div>
          <div className="p-6 space-y-6">
            <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Nama Potensi</label><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Ex: Kopi Robusta" className="h-12 rounded-md bg-surface-bright border-surface-variant/50 focus-visible:ring-primary" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Kategori</label><select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full h-12 rounded-md bg-surface-bright border border-surface-variant/50 px-4 font-medium text-sm">{categories.map(c => <option key={c}>{c}</option>)}</select></div>
              <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Status</label><select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="w-full h-12 rounded-md bg-surface-bright border border-surface-variant/50 px-4 font-medium text-sm">{statuses.map(s => <option key={s}>{s}</option>)}</select></div>
            </div>
            <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Deskripsi</label><textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={4} className="w-full px-4 py-3 rounded-md bg-surface-bright border border-surface-variant/50 font-body-md text-[15px] resize-none focus-within:ring-2 focus-within:ring-primary outline-none" placeholder="Deskripsi lengkap..." /></div>
            <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Gambar Sampul</label>
              <div className="flex flex-col gap-4">
                {form.image && <div className="relative w-full aspect-video rounded-md border border-surface-variant/50 overflow-hidden bg-surface-container"><img src={form.image} alt="Preview" className="w-full h-full object-cover" /><button onClick={() => setForm({...form, image: ""})} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 backdrop-blur-sm"><span className="material-symbols-outlined text-[18px]">close</span></button></div>}
                <div><input type="file" accept="image/*" onChange={handleFileChange} className="hidden" id="file-upload-potensi" />
                  <label htmlFor="file-upload-potensi" className="cursor-pointer w-full flex flex-col items-center justify-center gap-2 py-8 rounded-md bg-surface-bright border-2 border-dashed border-surface-variant/60 hover:bg-surface-container transition-colors group">
                    {uploading ? <><span className="material-symbols-outlined animate-spin text-[20px] text-primary">progress_activity</span><span className="text-sm text-primary">Mengunggah...</span></> : <><div className="w-12 h-12 rounded-full bg-surface-container group-hover:bg-primary/10 flex items-center justify-center text-on-surface-variant group-hover:text-primary transition-colors"><span className="material-symbols-outlined text-[20px]">cloud_upload</span></div><div className="text-center"><p className="text-sm text-on-surface">Pilih file foto</p><p className="text-xs text-on-surface-variant mt-1">PNG, JPG up to 5MB</p></div></>}
                  </label>
                </div>
              </div>
            </div>
            <div className="pt-4 border-t border-surface-variant/50">
              <div className="flex items-center justify-between mb-4"><div><h4 className="text-sm text-on-surface">Metrik Data</h4><p className="font-label-sm text-[11px] text-on-surface-variant">Spesifikasi teknis</p></div><button onClick={addMetric} className="h-8 px-3 rounded-lg bg-surface-container hover:bg-surface-variant/30 text-primary font-label-sm flex items-center gap-1 transition-colors"><span className="material-symbols-outlined text-[16px]">add</span>Tambah</button></div>
              <div className="space-y-3">{form.metrics.map((m, idx) => (<div key={idx} className="flex gap-2 items-center"><Input value={m.label} onChange={e => updateMetric(idx, 'label', e.target.value)} placeholder="Label" className="h-11 rounded-md bg-surface-bright border-surface-variant/50 flex-1 text-sm" /><Input value={m.value} onChange={e => updateMetric(idx, 'value', e.target.value)} placeholder="Nilai" className="h-11 rounded-md bg-surface-bright border-surface-variant/50 flex-1 font-body-md text-[14px]" />{form.metrics.length > 1 && <button onClick={() => removeMetric(idx)} className="w-11 h-11 rounded-md bg-error/10 text-error flex items-center justify-center shrink-0 hover:bg-error hover:text-white transition-colors"><span className="material-symbols-outlined text-[18px]">delete</span></button>}</div>))}</div>
            </div>
          </div>
          <div className="p-6 border-t border-surface-variant/50 bg-surface-container-low"><div className="flex gap-3 w-full justify-end"><Button onClick={resetForm} variant="outline" className="h-12 px-8 rounded-md text-sm">Batal</Button><Button onClick={handleSubmit} className="h-12 px-8 rounded-md bg-primary text-white text-sm">{editItem ? "Simpan" : "Tambah Potensi"}</Button></div></div>
        </div>
      ) : (

      <div className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative w-full sm:max-w-md">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant/70">search</span>
            <Input placeholder="Cari potensi desa..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-12 h-9 rounded-md bg-white border-surface-variant/50 focus-visible:ring-primary text-sm" />
          </div>
          <div className="font-label-sm text-on-surface-variant text-[14px]">{filtered.length} potensi</div>
        </div>
        <div className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow >
                <TableHead className="w-[80px]">Foto</TableHead>
                <TableHead >Nama Potensi</TableHead>
                <TableHead >Kategori</TableHead>
                <TableHead >Status</TableHead>
                <TableHead >Deskripsi</TableHead>
                <TableHead className="w-[120px] text-center">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((item) => (
                <TableRow key={item.id} className="group">
                  <TableCell >
                    <div className="w-14 h-14 rounded-md overflow-hidden bg-surface-container border border-surface-variant/30">
                      {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><span className="material-symbols-outlined text-[16px] text-on-surface-variant/40">landscape</span></div>}
                    </div>
                  </TableCell>
                  <TableCell className="font-medium text-sm text-on-surface group-hover:text-primary transition-colors">{item.name}</TableCell>
                  <TableCell><span className="bg-surface-container px-3 py-1.5 rounded-full text-xs text-on-surface-variant">{item.category}</span></TableCell>
                  <TableCell><span className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs ${statusBadge(item.status)}`}>{item.status}</span></TableCell>
                  <TableCell className="font-body-md text-[13px] text-on-surface-variant max-w-[250px] truncate">{item.description}</TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleEdit(item)} className="h-8 w-8 rounded-md bg-surface-container flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-colors shadow-sm"><span className="material-symbols-outlined text-[16px]">edit</span></button>
                      <button onClick={() => handleDelete(item.id)} className="h-8 w-8 rounded-md bg-surface-container flex items-center justify-center text-error hover:bg-error hover:text-white transition-colors shadow-sm"><span className="material-symbols-outlined text-[16px]">delete</span></button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {filtered.length === 0 && <div className="flex flex-col items-center justify-center py-20 text-on-surface-variant"><span className="material-symbols-outlined text-5xl opacity-30 mb-3">landscape</span><p className="font-medium text-sm">Belum ada data potensi</p></div>}
        </div>
      </div>
      )}
    </div>
  )
}
