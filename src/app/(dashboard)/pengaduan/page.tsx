"use client"

import { useEffect, useState } from "react"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"


interface Pengaduan {
  id: string; name: string; phone: string; category: string;
  title: string; description: string; photo: string; status: "baru" | "diproses" | "selesai"; date: string;
}

export default function PengaduanPage() {
  const [pengaduan, setPengaduan] = useState<Pengaduan[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedItem, setSelectedItem] = useState<Pengaduan | null>(null)
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState<string>("semua")

  const fetchData = () => {
    fetch("/api/pengaduan").then((r) => r.json()).then((d) => { setPengaduan(d); setLoading(false) }).catch(() => setLoading(false))
  }
  useEffect(() => { fetchData() }, [])

  const updateStatus = async (id: string, status: string) => {
    await fetch(`/api/pengaduan/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) })
    setSelectedItem(null); fetchData()
  }

  const deletePengaduan = async (id: string) => {
    if (!confirm("Yakin ingin menghapus pengaduan ini?")) return
    await fetch(`/api/pengaduan/${id}`, { method: "DELETE" }); setSelectedItem(null); fetchData()
  }

  const formatDate = (d: string) => new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })

  const statusBadge = (s: string) => {
    if (s === "baru") return "bg-error/10 text-error border-error/20"
    if (s === "diproses") return "bg-secondary/10 text-secondary border-secondary/20"
    return "bg-primary/10 text-primary border-primary/20"
  }

  const filtered = pengaduan
    .filter(p => filterStatus === "semua" || p.status === filterStatus)
    .filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.title.toLowerCase().includes(search.toLowerCase()))

  if (loading) return <div className="flex items-center justify-center h-full"><span className="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span></div>

  const tabs = [
    { key: "semua", label: "Semua", count: pengaduan.length },
    { key: "baru", label: "Baru", count: pengaduan.filter(p => p.status === "baru").length },
    { key: "diproses", label: "Diproses", count: pengaduan.filter(p => p.status === "diproses").length },
    { key: "selesai", label: "Selesai", count: pengaduan.filter(p => p.status === "selesai").length },
  ]

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Layanan <span className="text-primary">Pengaduan.</span></h2>
        <p className="text-sm text-muted-foreground mt-1">Kelola laporan dan aspirasi masyarakat desa.</p>
      </div>

      {selectedItem ? (
        <div className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
          <div className="p-6 border-b border-surface-variant/50 bg-surface-container-low">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-display-lg text-xl text-on-surface">Detail Pengaduan</h3>
                <p className="font-body-md text-on-surface-variant mt-1">Laporan masuk dari warga desa.</p>
              </div>
              {selectedItem && <span className={`px-4 py-1.5 rounded-full text-xs uppercase tracking-wider border ${statusBadge(selectedItem.status)}`}>{selectedItem.status}</span>}
            </div>
          </div>
          {selectedItem && (
            <div className="p-6 space-y-8">
              <div className="flex items-center gap-5">
                <div className="h-16 w-16 bg-surface-container rounded-full flex items-center justify-center border-4 border-surface-bright shadow-sm">
                  <span className="material-symbols-outlined text-3xl text-on-surface-variant">person</span>
                </div>
                <div><h3 className="font-title-md text-[18px] text-on-surface">{selectedItem.name}</h3><p className="text-[13px] text-on-surface-variant">{formatDate(selectedItem.date)}</p></div>
              </div>
              <div className="bg-surface-bright rounded-md p-6 border border-surface-variant/50 space-y-4">
                <div className="flex justify-between items-center border-b border-surface-variant/50 pb-4"><span className="font-label-sm text-on-surface-variant">No. HP</span><span className="font-body-md text-on-surface font-semibold">{selectedItem.phone}</span></div>
                <div className="flex justify-between items-center"><span className="font-label-sm text-on-surface-variant">Kategori</span><span className="font-body-md text-on-surface font-semibold">{selectedItem.category}</span></div>
              </div>
              <div>
                <h4 className="font-display-lg text-2xl text-on-surface mb-4 leading-tight">{selectedItem.title}</h4>
                <div className="p-6 rounded-md bg-surface-container-low border border-surface-variant/30"><p className="font-body-md text-[15px] text-on-surface leading-relaxed whitespace-pre-wrap">{selectedItem.description}</p></div>
              </div>
              {selectedItem.photo && <div><h5 className="text-sm text-on-surface-variant mb-3">Lampiran Foto</h5><div className="rounded-md overflow-hidden border border-surface-variant/50"><img src={selectedItem.photo} alt="Lampiran" className="w-full h-auto object-cover" /></div></div>}
            </div>
          )}
          {selectedItem && (
            <div className="p-6 border-t border-surface-variant/50 bg-surface-container-low gap-3 flex flex-col sm:flex-row justify-end">
              <Button onClick={() => setSelectedItem(null)} variant="outline" className="h-12 px-8 rounded-md text-sm">Kembali</Button>
              <Button onClick={() => deletePengaduan(selectedItem.id)} variant="outline" className="h-12 px-8 rounded-md border-error/30 text-error hover:bg-error hover:text-white transition-all">Hapus</Button>
              {selectedItem.status === "baru" && <Button onClick={() => updateStatus(selectedItem.id, "diproses")} className="h-12 px-8 rounded-md bg-secondary text-white hover:bg-secondary/90"><span className="material-symbols-outlined mr-2">pending</span>Proses Pengaduan</Button>}
              {selectedItem.status === "diproses" && <Button onClick={() => updateStatus(selectedItem.id, "selesai")} className="h-12 px-8 rounded-md bg-primary text-white hover:bg-primary/90"><span className="material-symbols-outlined mr-2">check_circle</span>Tandai Selesai</Button>}
            </div>
          )}
        </div>
      ) : (

      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4">
          <div className="flex gap-2 flex-wrap">
            {tabs.map(tab => (
              <button key={tab.key} onClick={() => setFilterStatus(tab.key)} className={`px-4 py-2 rounded-md font-title-md text-[13px] transition-all ${filterStatus === tab.key ? "bg-primary text-white shadow-md shadow-primary/20" : "bg-white text-on-surface-variant hover:bg-surface-bright border border-surface-variant/50"}`}>
                {tab.label} <span className="ml-1.5 opacity-80">({tab.count})</span>
              </button>
            ))}
          </div>
          <div className="relative w-full sm:max-w-md">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant/70">search</span>
            <Input placeholder="Cari nama atau judul..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-12 h-9 rounded-md bg-white border-surface-variant/50 focus-visible:ring-primary text-sm" />
          </div>
        </div>
        <div className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow >
                <TableHead >Pelapor</TableHead>
                <TableHead >Judul Laporan</TableHead>
                <TableHead >Kategori</TableHead>
                <TableHead >Status</TableHead>
                <TableHead className="text-right">Tanggal</TableHead>
                <TableHead className="w-[120px] text-center">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((item) => (
                <TableRow key={item.id} onClick={() => setSelectedItem(item)} className="group cursor-pointer">
                  <TableCell >
                    <div><p className="text-sm text-on-surface group-hover:text-primary transition-colors">{item.name}</p></div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {item.photo && (
                        <div className="w-12 h-10 rounded border border-surface-variant/50 overflow-hidden shrink-0">
                          <img src={item.photo} alt="Bukti" className="w-full h-full object-cover" />
                        </div>
                      )}
                      <span className="font-body-md text-[14px] text-on-surface max-w-[250px] truncate">{item.title}</span>
                    </div>
                  </TableCell>
                  <TableCell><span className="bg-surface-container px-3 py-1.5 rounded-full text-xs text-on-surface-variant">{item.category}</span></TableCell>
                  <TableCell><span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs capitalize ${statusBadge(item.status)}`}>{item.status}</span></TableCell>
                  <TableCell className="text-right text-[13px] text-on-surface-variant">{formatDate(item.date)}</TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={(e) => { e.stopPropagation(); setSelectedItem(item) }} className="h-8 w-8 rounded-md bg-surface-container flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-colors shadow-sm"><span className="material-symbols-outlined text-[16px]">visibility</span></button>
                      <button onClick={(e) => { e.stopPropagation(); deletePengaduan(item.id) }} className="h-8 w-8 rounded-md bg-surface-container flex items-center justify-center text-error hover:bg-error hover:text-white transition-colors shadow-sm"><span className="material-symbols-outlined text-[16px]">delete</span></button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {filtered.length === 0 && <div className="flex flex-col items-center justify-center py-20 text-on-surface-variant"><span className="material-symbols-outlined text-5xl opacity-30 mb-3">inbox</span><p className="font-medium text-sm">Tidak ada pengaduan ditemukan</p></div>}
        </div>
      </div>
      )}
    </div>
  )
}
