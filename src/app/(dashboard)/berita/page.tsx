"use client"

import { useEffect, useState } from "react"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

interface Berita {
  id: string; slug: string; title: string; category: string; content: string; snippet: string;
  image: string; author: string; date: string; status: "published" | "draft";
}

export default function BeritaPage() {
  const [berita, setBerita] = useState<Berita[]>([])
  const [search, setSearch] = useState("")
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState<Berita | null>(null)
  const [form, setForm] = useState({ title: "", category: "Kegiatan", content: "", image: "", status: "draft" as "published" | "draft" })
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)

  const fetchData = () => {
    fetch("/api/berita").then((r) => r.json()).then((d) => { setBerita(d); setLoading(false) }).catch(() => setLoading(false))
  }

  useEffect(() => { fetchData() }, [])

  const handleSubmit = async () => {
    const url = editItem ? `/api/berita/${editItem.id}` : "/api/berita"
    const method = editItem ? "PUT" : "POST"
    await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) })
    setShowForm(false); setEditItem(null); setForm({ title: "", category: "Kegiatan", content: "", image: "", status: "draft" as "published" | "draft" })
    fetchData()
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus berita ini?")) return
    await fetch(`/api/berita/${id}`, { method: "DELETE" })
    fetchData()
  }

  const handleEdit = (item: Berita) => {
    setEditItem(item)
    setForm({ title: item.title, category: item.category, content: item.content, image: item.image, status: item.status })
    setShowForm(true)
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.url) {
        setForm({ ...form, image: data.url });
      } else {
        alert(data.error || 'Gagal mengupload gambar');
      }
    } catch (err) {
      console.error(err);
      alert('Gagal mengupload gambar');
    } finally {
      setUploading(false);
    }
  }

  const filtered = berita.filter((b) => b.title.toLowerCase().includes(search.toLowerCase()))
  const formatDate = (d: string) => new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })

  if (loading) return <div className="flex items-center justify-center h-full"><span className="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span></div>

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Manajemen <span className="text-primary">Berita.</span></h2>
          <p className="text-sm text-muted-foreground mt-1">Kelola semua artikel dan publikasi berita desa.</p>
        </div>
        <Button onClick={() => { setShowForm(true); setEditItem(null); setForm({ title: "", category: "Kegiatan", content: "", image: "", status: "draft" as "published" | "draft" }) }} className="bg-primary hover:bg-primary-container text-white font-medium text-sm rounded-md h-9 px-4 shadow-sm transition-all active:scale-95 group">
          <span className="material-symbols-outlined mr-3 text-[18px] group-hover:rotate-90 transition-transform">add_circle</span>
          Tambah Berita
        </Button>
      </div>

      {/* Sheet Form */}
      {showForm ? (
        <div className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
          <div className="p-6 border-b border-surface-variant/50 bg-surface-container-low">
            <h3 className="font-display-lg text-xl text-on-surface">
              {editItem ? "Edit Berita" : "Tambah Berita Baru"}
            </h3>
            <p className="font-body-md text-on-surface-variant mt-1">
              Tulis artikel berita atau informasi terbaru untuk warga desa.
            </p>
          </div>
          <div className="p-6 space-y-6">
            <div>
              <label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Judul Artikel</label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Masukkan judul..." className="h-12 rounded-md bg-surface-bright border-surface-variant/50 focus-visible:ring-primary focus-visible:border-primary font-medium text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Kategori</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full h-12 rounded-md bg-surface-bright border border-surface-variant/50 px-4 font-medium text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all appearance-none cursor-pointer">
                  {["Kegiatan", "Pertanian", "Pariwisata", "UMKM", "Kesehatan", "Sosial", "Informasi", "Pemerintahan"].map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Status Publikasi</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as "published" | "draft" })} className="w-full h-12 rounded-md bg-surface-bright border border-surface-variant/50 px-4 font-medium text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all appearance-none cursor-pointer">
                  <option value="draft">Draft (Simpan Sementara)</option>
                  <option value="published">Published (Tampilkan di Publik)</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Gambar / Foto Sampul</label>
              <div className="flex flex-col gap-4">
                {form.image && (
                  <div className="relative w-full aspect-video rounded-md border border-surface-variant/50 overflow-hidden bg-surface-container">
                    <img src={form.image} alt="Preview" className="w-full h-full object-cover" />
                    <button onClick={() => setForm({...form, image: ""})} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 backdrop-blur-sm transition-colors">
                      <span className="material-symbols-outlined text-[18px]">close</span>
                    </button>
                  </div>
                )}
                <div className="flex items-center gap-4">
                  <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" id="file-upload" />
                  <label htmlFor="file-upload" className="cursor-pointer w-full flex flex-col items-center justify-center gap-2 py-8 rounded-md bg-surface-bright border-2 border-dashed border-surface-variant/60 hover:bg-surface-container transition-colors group">
                    {uploading ? (
                      <>
                        <span className="material-symbols-outlined animate-spin text-[20px] text-primary">progress_activity</span>
                        <span className="text-sm text-primary">Mengunggah...</span>
                      </>
                    ) : (
                      <>
                        <div className="w-12 h-12 rounded-full bg-surface-container group-hover:bg-primary/10 flex items-center justify-center text-on-surface-variant group-hover:text-primary transition-colors">
                          <span className="material-symbols-outlined text-[20px]">cloud_upload</span>
                        </div>
                        <div className="text-center">
                          <p className="text-sm text-on-surface">Pilih file atau tarik ke sini</p>
                          <p className="text-xs text-on-surface-variant mt-1">PNG, JPG up to 5MB</p>
                        </div>
                      </>
                    )}
                  </label>
                </div>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Isi Konten Berita</label>
              <div className="rounded-md bg-surface-bright border border-surface-variant/50 focus-within:ring-2 focus-within:ring-primary/50 focus-within:border-primary transition-all overflow-hidden flex flex-col">
                <div className="bg-surface-container px-3 py-2 border-b border-surface-variant/50 flex gap-2">
                   <button className="p-1.5 rounded hover:bg-surface-variant/20 text-on-surface-variant"><span className="material-symbols-outlined text-[18px]">format_bold</span></button>
                   <button className="p-1.5 rounded hover:bg-surface-variant/20 text-on-surface-variant"><span className="material-symbols-outlined text-[18px]">format_italic</span></button>
                   <div className="w-px h-6 bg-surface-variant/40 my-auto mx-1"></div>
                   <button className="p-1.5 rounded hover:bg-surface-variant/20 text-on-surface-variant"><span className="material-symbols-outlined text-[18px]">format_list_bulleted</span></button>
                </div>
                <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={12} placeholder="Tuliskan isi berita selengkapnya di sini..." className="w-full px-5 py-4 bg-transparent outline-none font-body-md text-[15px] resize-none leading-relaxed text-on-surface" />
              </div>
            </div>
          </div>
          <div className="p-6 border-t border-surface-variant/50 bg-surface-container-low">
            <div className="flex gap-3 w-full justify-end">
              <Button onClick={() => setShowForm(false)} variant="outline" className="h-12 px-8 rounded-md text-sm">Batal</Button>
              <Button onClick={handleSubmit} className="h-12 px-8 rounded-md bg-primary text-white text-sm">
                <span className="material-symbols-outlined mr-2 text-[18px]">save</span>
                {editItem ? "Simpan Perubahan" : "Terbitkan Berita"}
              </Button>
            </div>
          </div>
        </div>
      ) : (

      <div className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative w-full sm:max-w-md">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant/70">search</span>
            <Input placeholder="Cari judul berita..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-12 h-9 rounded-md bg-white border-surface-variant/50 focus-visible:ring-primary focus-visible:border-primary text-sm" />
          </div>
          <div className="font-label-sm text-on-surface-variant text-[14px]">{filtered.length} berita</div>
        </div>
        
        <div className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow >
                <TableHead className="w-[140px]">Status</TableHead>
                <TableHead >Judul Artikel</TableHead>
                <TableHead >Kategori</TableHead>
                <TableHead >Penulis</TableHead>
                <TableHead className="text-right">Tanggal</TableHead>
                <TableHead className="w-[120px] text-center">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((item) => (
                <TableRow key={item.id} className="group">
                  <TableCell >
                    {item.status === "draft" ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-secondary/20 px-3 py-1.5 text-xs bg-secondary/10 text-secondary">
                        <span className="material-symbols-outlined text-[16px]">draft</span> Draft
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 px-3 py-1.5 text-xs bg-primary/10 text-primary">
                        <span className="material-symbols-outlined text-[16px]">check_circle</span> Published
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="font-medium text-sm text-on-surface group-hover:text-primary transition-colors max-w-[300px] truncate">{item.title}</TableCell>
                  <TableCell><span className="bg-surface-container px-3 py-1.5 rounded-full text-xs text-on-surface-variant">{item.category}</span></TableCell>
                  <TableCell className="text-sm text-on-surface-variant">{item.author}</TableCell>
                  <TableCell className="text-right text-[13px] text-on-surface-variant">{formatDate(item.date)}</TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleEdit(item)} className="h-8 w-8 rounded-md bg-surface-container flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-colors shadow-sm">
                        <span className="material-symbols-outlined text-[16px]">edit</span>
                      </button>
                      <button onClick={() => handleDelete(item.id)} className="h-8 w-8 rounded-md bg-surface-container flex items-center justify-center text-error hover:bg-error hover:text-white transition-colors shadow-sm">
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    )}
    </div>
  )
}
