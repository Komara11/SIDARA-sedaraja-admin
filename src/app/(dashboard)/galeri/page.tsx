"use client"

import { useEffect, useState } from "react"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface GaleriItem { id: string; title: string; category: string; date: string; image: string; }

export default function GaleriPage() {
  const [images, setImages] = useState<GaleriItem[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [search, setSearch] = useState("")
  const [form, setForm] = useState({ title: "", category: "Kegiatan", image: "" })

  const fetchData = () => { fetch("/api/galeri").then(r => r.json()).then(d => { setImages(d); setLoading(false) }).catch(() => setLoading(false)) }
  useEffect(() => { fetchData() }, [])

  const handleSubmit = async () => {
    await fetch("/api/galeri", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) })
    setShowForm(false); setForm({ title: "", category: "Kegiatan", image: "" }); fetchData()
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    setUploading(true);
    const formData = new FormData(); formData.append('file', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.url) setForm({ ...form, image: data.url }); else alert(data.error || 'Gagal mengupload gambar');
    } catch { alert('Gagal mengupload gambar'); } finally { setUploading(false); }
  }

  const handleDelete = async (id: string) => { if (!confirm("Hapus foto ini?")) return; await fetch(`/api/galeri/${id}`, { method: "DELETE" }); fetchData() }
  const formatDate = (d: string) => new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
  const filtered = images.filter(i => i.title.toLowerCase().includes(search.toLowerCase()) || i.category.toLowerCase().includes(search.toLowerCase()))

  if (loading) return <div className="flex items-center justify-center h-full"><span className="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span></div>

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Galeri <span className="text-primary">Desa.</span></h2>
          <p className="text-sm text-muted-foreground mt-1">Kelola foto kegiatan dan potensi wisata desa.</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="bg-primary hover:bg-primary-container text-white font-medium text-sm rounded-md h-9 px-4 shadow-sm transition-all active:scale-95 group">
          <span className="material-symbols-outlined mr-2 text-[18px] group-hover:-translate-y-1 transition-transform">upload</span>Unggah Foto
        </Button>
      </div>

      {showForm ? (
        <div className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
          <div className="p-6 border-b border-surface-variant/50 bg-surface-container-low">
            <h3 className="font-display-lg text-xl text-on-surface">Tambah Foto Baru</h3>
            <p className="font-body-md text-on-surface-variant mt-1">Unggah foto terbaru untuk galeri publik.</p>
          </div>
          <div className="p-6 space-y-6">
            <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Judul / Keterangan</label><Input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Judul foto..." className="h-12 rounded-md bg-surface-bright border-surface-variant/50 focus-visible:ring-primary" /></div>
            <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Kategori</label>
              <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full h-12 rounded-md bg-surface-bright border border-surface-variant/50 px-4 font-medium text-sm">{["Kegiatan","Pertanian","Pariwisata","UMKM","Perikanan","Sosial","Fasilitas","Pemerintahan","Infrastruktur","Kesehatan"].map(c => <option key={c}>{c}</option>)}</select>
            </div>
            <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Gambar Galeri</label>
              <div className="flex flex-col gap-4">
                {form.image && <div className="relative w-full aspect-video rounded-md border border-surface-variant/50 overflow-hidden bg-surface-container"><img src={form.image} alt="Preview" className="w-full h-full object-cover" /><button onClick={() => setForm({...form, image: ""})} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 backdrop-blur-sm transition-colors"><span className="material-symbols-outlined text-[18px]">close</span></button></div>}
                <div><input type="file" accept="image/*" onChange={handleFileChange} className="hidden" id="file-upload-galeri" />
                  <label htmlFor="file-upload-galeri" className="cursor-pointer w-full flex flex-col items-center justify-center gap-2 py-8 rounded-md bg-surface-bright border-2 border-dashed border-surface-variant/60 hover:bg-surface-container transition-colors group">
                    {uploading ? <><span className="material-symbols-outlined animate-spin text-[20px] text-primary">progress_activity</span><span className="text-sm text-primary">Mengunggah...</span></> : <><div className="w-12 h-12 rounded-full bg-surface-container group-hover:bg-primary/10 flex items-center justify-center text-on-surface-variant group-hover:text-primary transition-colors"><span className="material-symbols-outlined text-[20px]">cloud_upload</span></div><div className="text-center"><p className="text-sm text-on-surface">Pilih file foto</p><p className="text-xs text-on-surface-variant mt-1">PNG, JPG up to 5MB</p></div></>}
                  </label>
                </div>
              </div>
            </div>
          </div>
          <div className="p-6 border-t border-surface-variant/50 bg-surface-container-low"><div className="flex gap-3 w-full justify-end"><Button onClick={() => setShowForm(false)} variant="outline" className="h-12 px-8 rounded-md text-sm">Batal</Button><Button onClick={handleSubmit} className="h-12 px-8 rounded-md bg-primary text-white text-sm">Tambah Ke Galeri</Button></div></div>
        </div>
      ) : (

      <div className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative w-full sm:max-w-md">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant/70">search</span>
            <Input placeholder="Cari foto galeri..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-12 h-9 rounded-md bg-white border-surface-variant/50 focus-visible:ring-primary text-sm" />
          </div>
          <div className="font-label-sm text-on-surface-variant text-[14px]">{filtered.length} foto</div>
        </div>
        <div className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow >
                <TableHead className="w-[80px]">Preview</TableHead>
                <TableHead >Judul</TableHead>
                <TableHead >Kategori</TableHead>
                <TableHead className="text-right">Tanggal Upload</TableHead>
                <TableHead className="w-[80px] text-center">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((img) => (
                <TableRow key={img.id} className="group">
                  <TableCell >
                    <div className="w-14 h-14 rounded-md overflow-hidden bg-surface-container border border-surface-variant/30">
                      {img.image ? <img src={img.image} alt={img.title} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><span className="material-symbols-outlined text-[16px] text-on-surface-variant/40">photo_camera</span></div>}
                    </div>
                  </TableCell>
                  <TableCell className="font-medium text-sm text-on-surface group-hover:text-primary transition-colors max-w-[300px] truncate">{img.title}</TableCell>
                  <TableCell><span className="bg-primary/10 text-primary border border-primary/20 px-3 py-1.5 rounded-full text-xs">{img.category}</span></TableCell>
                  <TableCell className="text-right text-[13px] text-on-surface-variant">{formatDate(img.date)}</TableCell>
                  <TableCell className="text-center">
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleDelete(img.id)} className="h-8 w-8 rounded-md bg-surface-container flex items-center justify-center text-error hover:bg-error hover:text-white transition-colors shadow-sm"><span className="material-symbols-outlined text-[16px]">delete</span></button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {filtered.length === 0 && <div className="flex flex-col items-center justify-center py-20 text-on-surface-variant"><span className="material-symbols-outlined text-5xl opacity-30 mb-3">photo_camera</span><p className="font-medium text-sm">Belum ada foto di galeri</p></div>}
        </div>
      </div>
    )}
    </div>
  )
}
