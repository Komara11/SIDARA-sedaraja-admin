"use client"

import { useEffect, useState } from "react"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface LembagaItem { id: string; name: string; desc: string; icon: string; color: string; ketua: string; anggota: number; }

export default function KelembagaanPage() {
  const [data, setData] = useState<LembagaItem[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState<LembagaItem | null>(null)
  const [search, setSearch] = useState("")
  const [form, setForm] = useState({ name: "", desc: "", icon: "groups", color: "primary", ketua: "", anggota: 0 })

  const fetchData = () => { fetch("/api/kelembagaan").then(r => r.json()).then(d => { setData(d); setLoading(false) }) }
  useEffect(() => { fetchData() }, [])

  const handleSubmit = async () => {
    const url = editItem ? `/api/kelembagaan/${editItem.id}` : "/api/kelembagaan"
    await fetch(url, { method: editItem ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) })
    setShowForm(false); setEditItem(null); fetchData()
  }

  const handleEdit = (item: LembagaItem) => { setEditItem(item); setForm({ name: item.name, desc: item.desc, icon: item.icon, color: item.color, ketua: item.ketua, anggota: item.anggota }); setShowForm(true) }
  const handleDelete = async (id: string) => { if (!confirm("Hapus?")) return; await fetch(`/api/kelembagaan/${id}`, { method: "DELETE" }); fetchData() }
  const filtered = data.filter(d => d.name.toLowerCase().includes(search.toLowerCase()) || d.ketua.toLowerCase().includes(search.toLowerCase()))

  if (loading) return <div className="flex items-center justify-center h-full"><span className="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span></div>

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Data <span className="text-primary">Kelembagaan.</span></h2>
          <p className="text-sm text-muted-foreground mt-1">Kelola profil lembaga dan organisasi desa.</p>
        </div>
        <Button onClick={() => { setShowForm(true); setEditItem(null); setForm({ name: "", desc: "", icon: "groups", color: "primary", ketua: "", anggota: 0 }) }} className="bg-primary hover:bg-primary-container text-white font-medium text-sm rounded-md h-9 px-4 shadow-sm">
          <span className="material-symbols-outlined mr-3">add_circle</span>Tambah Lembaga
        </Button>
      </div>

      {showForm ? (
        <div className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
          <div className="p-6 border-b border-surface-variant/50 bg-surface-container-low">
            <h3 className="font-display-lg text-xl text-on-surface">{editItem ? "Edit Lembaga" : "Tambah Lembaga Baru"}</h3>
            <p className="font-body-md text-on-surface-variant mt-1">Kelola informasi profil organisasi masyarakat.</p>
          </div>
          <div className="p-6 space-y-6">
            <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Nama Lembaga</label><Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Contoh: Karang Taruna" className="h-12 rounded-md bg-surface-bright border-surface-variant/50 focus-visible:ring-primary" /></div>
            <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Deskripsi</label><textarea value={form.desc} onChange={e => setForm({...form, desc: e.target.value})} rows={4} placeholder="Tugas dan fungsi lembaga..." className="w-full px-4 py-3 rounded-md bg-surface-bright border border-surface-variant/50 font-body-md text-[14px] resize-none focus-within:ring-2 focus-within:ring-primary/50 outline-none" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Ikon (Material)</label><Input value={form.icon} onChange={e => setForm({...form, icon: e.target.value})} placeholder="Ex: groups" className="h-12 rounded-md bg-surface-bright border-surface-variant/50" /></div>
              <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Warna</label><select value={form.color} onChange={e => setForm({...form, color: e.target.value})} className="w-full h-12 rounded-md bg-surface-bright border border-surface-variant/50 px-4 text-sm"><option value="primary">Hijau</option><option value="secondary">Biru</option><option value="tertiary">Orange</option><option value="error">Merah</option></select></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Nama Ketua</label><Input value={form.ketua} onChange={e => setForm({...form, ketua: e.target.value})} placeholder="Nama ketua" className="h-12 rounded-md bg-surface-bright border-surface-variant/50" /></div>
              <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Total Anggota</label><Input type="number" value={form.anggota} onChange={e => setForm({...form, anggota: parseInt(e.target.value) || 0})} placeholder="0" className="h-12 rounded-md bg-surface-bright border-surface-variant/50" /></div>
            </div>
          </div>
          <div className="p-6 border-t border-surface-variant/50 bg-surface-container-low"><div className="flex gap-3 w-full justify-end"><Button onClick={() => setShowForm(false)} variant="outline" className="h-12 px-8 rounded-md text-sm">Batal</Button><Button onClick={handleSubmit} className="h-12 px-8 rounded-md bg-primary text-white text-sm">Simpan</Button></div></div>
        </div>
      ) : (

      <div className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative w-full sm:max-w-md">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant/70">search</span>
            <Input placeholder="Cari lembaga..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-12 h-9 rounded-md bg-white border-surface-variant/50 focus-visible:ring-primary text-sm" />
          </div>
          <div className="font-label-sm text-on-surface-variant text-[14px]">{filtered.length} lembaga</div>
        </div>
        <div className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow >
                <TableHead >Nama Lembaga</TableHead>
                <TableHead >Deskripsi</TableHead>
                <TableHead >Ketua</TableHead>
                <TableHead className="text-center">Anggota</TableHead>
                <TableHead className="w-[120px] text-center">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((item) => (
                <TableRow key={item.id} className="group">
                  <TableCell >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center text-primary shrink-0"><span className="material-symbols-outlined text-[16px]">{item.icon}</span></div>
                      <span className="font-medium text-sm text-on-surface group-hover:text-primary transition-colors">{item.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-body-md text-[13px] text-on-surface-variant max-w-[300px] truncate">{item.desc}</TableCell>
                  <TableCell className="text-sm text-on-surface">{item.ketua}</TableCell>
                  <TableCell className="text-center"><span className="font-bold text-primary bg-primary/10 px-3 py-1 rounded-full text-[13px]">{item.anggota}</span></TableCell>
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
          {filtered.length === 0 && <div className="flex flex-col items-center justify-center py-20 text-on-surface-variant"><span className="material-symbols-outlined text-5xl opacity-30 mb-3">groups</span><p className="font-medium text-sm">Belum ada data kelembagaan</p></div>}
        </div>
      </div>
    )}
    </div>
  )
}
