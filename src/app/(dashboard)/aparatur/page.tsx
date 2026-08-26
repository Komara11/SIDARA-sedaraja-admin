"use client"

import { useEffect, useState } from "react"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

interface Aparatur {
  id: string;
  name: string;
  role: string;
  level: number;
  photo?: string;
}

export default function AparaturPage() {
  const [aparatur, setAparatur] = useState<Aparatur[]>([])
  const [search, setSearch] = useState("")
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState<Aparatur | null>(null)
  const [form, setForm] = useState({ name: "", role: "", level: 2, photo: "" })
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)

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
        setForm({ ...form, photo: data.url });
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

  const fetchData = () => {
    fetch("/api/aparatur")
      .then((r) => r.json())
      .then((d) => { setAparatur(d); setLoading(false) })
      .catch(() => setLoading(false))
  }

  useEffect(() => { fetchData() }, [])

  const handleSubmit = async () => {
    const url = editItem ? `/api/aparatur/${editItem.id}` : "/api/aparatur"
    const method = editItem ? "PUT" : "POST"
    await fetch(url, { 
      method, 
      headers: { "Content-Type": "application/json" }, 
      body: JSON.stringify(form) 
    })
    setShowForm(false)
    setEditItem(null)
    setForm({ name: "", role: "", level: 2, photo: "" })
    fetchData()
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus aparatur ini?")) return
    await fetch(`/api/aparatur/${id}`, { method: "DELETE" })
    fetchData()
  }

  const handleEdit = (item: Aparatur) => {
    setEditItem(item)
    setForm({ name: item.name, role: item.role, level: item.level, photo: item.photo || "" })
    setShowForm(true)
  }

  const filtered = aparatur
    .filter((a) => a.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => a.level - b.level)

  if (loading) return <div className="flex items-center justify-center h-full"><span className="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span></div>

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Aparatur <span className="text-primary">Desa.</span></h2>
          <p className="text-sm text-muted-foreground mt-1">Kelola struktur kepengurusan pemerintah desa.</p>
        </div>
        <Button onClick={() => { setShowForm(true); setEditItem(null); setForm({ name: "", role: "", level: 2, photo: "" }) }} className="bg-primary hover:bg-primary-container text-white font-medium text-sm rounded-md h-9 px-4 shadow-sm transition-all active:scale-95 group">
          <span className="material-symbols-outlined mr-3 text-[18px] group-hover:rotate-90 transition-transform">add_circle</span>
          Tambah Aparatur
        </Button>
      </div>

      {/* Sheet Form */}
      {showForm ? (
        <div className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
          <div className="p-6 border-b border-surface-variant/50 bg-surface-container-low">
            <h3 className="font-display-lg text-xl text-on-surface">
              {editItem ? "Edit Aparatur" : "Tambah Aparatur"}
            </h3>
            <p className="font-body-md text-on-surface-variant mt-1">
              {editItem ? "Perbarui informasi aparatur desa." : "Masukkan profil aparatur pemerintahan baru."}
            </p>
          </div>
          <div className="p-6 space-y-6">
            <div>
              <label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Nama Lengkap</label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nama lengkap..." className="h-12 rounded-md bg-surface-bright border-surface-variant/50 focus-visible:ring-primary focus-visible:border-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Jabatan</label>
              <Input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="Contoh: Sekretaris Desa" className="h-12 rounded-md bg-surface-bright border-surface-variant/50 focus-visible:ring-primary focus-visible:border-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Tingkat Hirarki</label>
              <select value={form.level} onChange={(e) => setForm({ ...form, level: Number(e.target.value) })} className="w-full h-12 rounded-md bg-surface-bright border border-surface-variant/50 px-4 font-medium text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all appearance-none cursor-pointer">
                <option value={1}>Level 1 (Kepala Desa)</option>
                <option value={2}>Level 2 (Sekretaris, Kasi, Kaur)</option>
                <option value={3}>Level 3 (Kepala Dusun, Staf)</option>
                <option value={4}>Level 4 (Lainnya)</option>
              </select>
              <p className="font-label-sm text-[11px] text-on-surface-variant mt-2">*Menentukan posisi di bagan struktur organisasi.</p>
            </div>
            <div>
              <label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Foto / Pas Foto</label>
              <div className="flex flex-col gap-4">
                {form.photo && (
                  <div className="relative w-32 h-40 rounded-md border border-surface-variant/50 overflow-hidden bg-surface-container">
                    <img src={form.photo} alt="Preview" className="w-full h-full object-cover" />
                    <button onClick={() => setForm({...form, photo: ""})} className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 backdrop-blur-sm transition-colors">
                      <span className="material-symbols-outlined text-[16px]">close</span>
                    </button>
                  </div>
                )}
                <div className="flex items-center gap-4">
                  <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" id="photo-upload" />
                  <label htmlFor="photo-upload" className="cursor-pointer w-full flex flex-col items-center justify-center gap-2 py-8 rounded-md bg-surface-bright border-2 border-dashed border-surface-variant/60 hover:bg-surface-container transition-colors group">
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
                          <p className="text-sm text-on-surface">Pilih pas foto</p>
                          <p className="text-xs text-on-surface-variant mt-1">PNG, JPG up to 2MB</p>
                        </div>
                      </>
                    )}
                  </label>
                </div>
              </div>
            </div>
          </div>
          <div className="p-6 border-t border-surface-variant/50 bg-surface-container-low">
            <div className="flex gap-3 w-full justify-end">
              <Button onClick={() => setShowForm(false)} variant="outline" className="h-12 px-8 rounded-md text-sm">Batal</Button>
              <Button onClick={handleSubmit} className="h-12 px-8 rounded-md bg-primary text-white text-sm">{editItem ? "Simpan" : "Tambah"}</Button>
            </div>
          </div>
        </div>
      ) : (

      <div className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative w-full sm:max-w-md">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant/70">search</span>
            <Input placeholder="Cari aparatur..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-12 h-9 rounded-md bg-white border-surface-variant/50 focus-visible:ring-primary focus-visible:border-primary text-sm" />
          </div>
          <div className="font-label-sm text-on-surface-variant text-[14px]">{filtered.length} orang</div>
        </div>
        
        <div className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow >
                <TableHead className="w-[80px]">Foto</TableHead>
                <TableHead >Nama Lengkap</TableHead>
                <TableHead >Jabatan</TableHead>
                <TableHead className="w-[120px] text-center">Tingkat</TableHead>
                <TableHead className="w-[120px] text-center">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((item) => (
                <TableRow key={item.id} className="group">
                  <TableCell>
                    <div className="w-10 h-12 rounded bg-surface-container border border-surface-variant/30 overflow-hidden">
                      {item.photo ? (
                        <img src={item.photo} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="material-symbols-outlined text-[16px] text-on-surface-variant/40">person</span>
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="font-medium text-sm text-on-surface group-hover:text-primary transition-colors">{item.name}</TableCell>
                  <TableCell className="font-body-md text-on-surface-variant">{item.role}</TableCell>
                  <TableCell className="text-center">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-surface-container font-label-sm font-bold text-on-surface-variant">
                      {item.level}
                    </span>
                  </TableCell>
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
