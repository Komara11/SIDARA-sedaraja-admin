"use client"

import { useEffect, useState } from "react"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface AgendaItem { id: string; title: string; date: string; month: string; year: string; time: string; location: string; type: string; status: string; description: string; }

export default function AgendaPage() {
  const [agenda, setAgenda] = useState<AgendaItem[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState<AgendaItem | null>(null)
  const [search, setSearch] = useState("")
  const [form, setForm] = useState({ title: "", date: "", month: "Agu", year: "2026", time: "", location: "", type: "Umum", status: "Dijadwalkan", description: "" })

  const fetchData = () => { fetch("/api/agenda").then(r => r.json()).then(d => { setAgenda(d); setLoading(false) }) }
  useEffect(() => { fetchData() }, [])

  const handleSubmit = async () => {
    const url = editItem ? `/api/agenda/${editItem.id}` : "/api/agenda"
    await fetch(url, { method: editItem ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) })
    setShowForm(false); setEditItem(null); fetchData()
  }

  const handleEdit = (item: AgendaItem) => { setEditItem(item); setForm(item); setShowForm(true) }
  const handleDelete = async (id: string) => { if (!confirm("Hapus?")) return; await fetch(`/api/agenda/${id}`, { method: "DELETE" }); fetchData() }

  const statusBadge = (s: string) => {
    if (s === "Dijadwalkan") return "bg-secondary/10 text-secondary border-secondary/20"
    if (s === "Berlangsung") return "bg-tertiary/10 text-tertiary border-tertiary/20"
    if (s === "Selesai") return "bg-primary/10 text-primary border-primary/20"
    return "bg-error/10 text-error border-error/20"
  }

  const filtered = agenda.filter(a => a.title.toLowerCase().includes(search.toLowerCase()) || a.location.toLowerCase().includes(search.toLowerCase()))

  if (loading) return <div className="flex items-center justify-center h-full"><span className="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span></div>

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Agenda <span className="text-primary">Kegiatan.</span></h2>
          <p className="text-sm text-muted-foreground mt-1">Jadwal kegiatan, rapat, dan acara desa mendatang.</p>
        </div>
        <Button onClick={() => { setShowForm(true); setEditItem(null); setForm({ title: "", date: "", month: "Agu", year: "2026", time: "", location: "", type: "Umum", status: "Dijadwalkan", description: "" }) }} className="bg-primary hover:bg-primary-container text-white font-medium text-sm rounded-md h-9 px-4 shadow-sm">
          <span className="material-symbols-outlined mr-3 text-[18px]">event_available</span>Buat Agenda
        </Button>
      </div>

      {showForm ? (
        <div className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
          <div className="p-6 border-b border-surface-variant/50 bg-surface-container-low">
            <h3 className="font-display-lg text-xl text-on-surface">{editItem ? "Edit Agenda" : "Buat Agenda Baru"}</h3>
            <p className="font-body-md text-on-surface-variant mt-1">Jadwalkan kegiatan atau acara resmi pemerintah desa.</p>
          </div>
          <div className="p-6 space-y-6">
            <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Judul Kegiatan</label><Input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Judul kegiatan" className="h-12 rounded-md bg-surface-bright border-surface-variant/50 focus-visible:ring-primary" /></div>
            <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Tanggal Pelaksanaan</label>
              <div className="grid grid-cols-3 gap-3">
                <Input value={form.date} onChange={e => setForm({...form, date: e.target.value})} placeholder="Tgl" className="h-12 rounded-md bg-surface-bright border-surface-variant/50 text-center" />
                <select value={form.month} onChange={e => setForm({...form, month: e.target.value})} className="h-12 rounded-md bg-surface-bright border border-surface-variant/50 px-2 text-sm">{["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"].map(m => <option key={m}>{m}</option>)}</select>
                <Input value={form.year} onChange={e => setForm({...form, year: e.target.value})} placeholder="Tahun" className="h-12 rounded-md bg-surface-bright border-surface-variant/50 text-center" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Waktu</label><Input value={form.time} onChange={e => setForm({...form, time: e.target.value})} placeholder="09:00 - 12:00" className="h-12 rounded-md bg-surface-bright border-surface-variant/50" /></div>
              <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Lokasi</label><Input value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="Lokasi" className="h-12 rounded-md bg-surface-bright border-surface-variant/50" /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Jenis</label><select value={form.type} onChange={e => setForm({...form, type: e.target.value})} className="w-full h-12 rounded-md bg-surface-bright border border-surface-variant/50 px-4 text-sm"><option>Umum</option><option>Rapat</option><option>Peringatan</option><option>Sosialisasi</option></select></div>
              <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Status</label><select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className="w-full h-12 rounded-md bg-surface-bright border border-surface-variant/50 px-4 text-sm"><option>Dijadwalkan</option><option>Berlangsung</option><option>Selesai</option><option>Dibatalkan</option></select></div>
            </div>
            <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Deskripsi</label><textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={4} placeholder="Keterangan detail..." className="w-full px-4 py-3 rounded-md bg-surface-bright border border-surface-variant/50 font-body-md text-[14px] resize-none focus-within:ring-2 focus-within:ring-primary/50 outline-none" /></div>
          </div>
          <div className="p-6 border-t border-surface-variant/50 bg-surface-container-low">
            <div className="flex gap-3 w-full justify-end"><Button onClick={() => setShowForm(false)} variant="outline" className="h-12 px-8 rounded-md text-sm">Batal</Button><Button onClick={handleSubmit} className="h-12 px-8 rounded-md bg-primary text-white text-sm">Simpan Agenda</Button></div>
          </div>
        </div>
      ) : (

      <div className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative w-full sm:max-w-md">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant/70">search</span>
            <Input placeholder="Cari agenda kegiatan..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-12 h-9 rounded-md bg-white border-surface-variant/50 focus-visible:ring-primary text-sm" />
          </div>
          <div className="font-label-sm text-on-surface-variant text-[14px]">{filtered.length} kegiatan</div>
        </div>
        <div className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow >
                <TableHead >Kegiatan</TableHead>
                <TableHead >Tanggal</TableHead>
                <TableHead >Waktu</TableHead>
                <TableHead >Lokasi</TableHead>
                <TableHead >Jenis</TableHead>
                <TableHead >Status</TableHead>
                <TableHead className="w-[120px] text-center">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((item) => (
                <TableRow key={item.id} className="group">
                  <TableCell className="font-medium text-sm text-on-surface pl-8 group-hover:text-primary transition-colors max-w-[280px] truncate">{item.title}</TableCell>
                  <TableCell className="font-body-md text-[14px] text-on-surface-variant whitespace-nowrap">{item.date} {item.month} {item.year}</TableCell>
                  <TableCell className="font-body-md text-[14px] text-on-surface-variant whitespace-nowrap">{item.time}</TableCell>
                  <TableCell className="font-body-md text-[14px] text-on-surface-variant max-w-[180px] truncate">{item.location}</TableCell>
                  <TableCell><span className="bg-surface-container px-3 py-1.5 rounded-full text-xs text-on-surface-variant">{item.type}</span></TableCell>
                  <TableCell><span className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs ${statusBadge(item.status)}`}>{item.status}</span></TableCell>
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
          {filtered.length === 0 && <div className="flex flex-col items-center justify-center py-20 text-on-surface-variant"><span className="material-symbols-outlined text-5xl opacity-30 mb-3">event</span><p className="font-medium text-sm">Belum ada agenda kegiatan</p></div>}
        </div>
      </div>
    )}
    </div>
  )
}
