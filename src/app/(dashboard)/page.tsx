"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface DashboardStats {
  totalBerita: number;
  beritaPublished: number;
  totalPengaduan: number;
  pengaduanBaru: number;
  totalGaleri: number;
  totalAgenda: number;
  totalPotensi: number;
  totalInformasi: number;
  totalSurat: number;
  totalPenduduk: number;
  recentPengaduan: Array<{ id: string; name: string; title: string; date: string; category: string; status: string }>;
  recentBerita: Array<{ id: string; title: string; category: string; date: string; status: string }>;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)

  useEffect(() => {
    fetch("/api/dashboard")
      .then((res) => res.json())
      .then(setStats)
      .catch(() => {})
  }, [])

  if (!stats) {
    return (
      <div className="flex items-center justify-center h-full">
        <span className="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span>
      </div>
    )
  }

  const statCards = [
    { title: "Pengaduan Baru", icon: "warning", value: stats.pengaduanBaru.toString(), desc: "Membutuhkan tanggapan", color: "error" },
    { title: "Total Berita", icon: "description", value: stats.totalBerita.toString(), desc: `${stats.beritaPublished} dipublikasikan`, color: "primary" },
    { title: "Potensi Lokal", icon: "landscape", value: stats.totalPotensi.toString(), desc: "Destinasi & UMKM", color: "secondary" },
    { title: "Informasi Resmi", icon: "assignment", value: stats.totalInformasi.toString(), desc: "Surat & Pengumuman", color: "tertiary" },
    { title: "Arsip Surat", icon: "inbox", value: stats.totalSurat.toString(), desc: "Layanan administrasi", color: "primary" },
    { title: "Total Penduduk", icon: "group", value: stats.totalPenduduk.toLocaleString('id-ID'), desc: "Berdasarkan demografi", color: "secondary" },
    { title: "Total Galeri", icon: "image", value: stats.totalGaleri.toString(), desc: "Foto kegiatan", color: "primary" },
    { title: "Agenda Aktif", icon: "calendar_month", value: stats.totalAgenda.toString(), desc: "Kegiatan mendatang", color: "tertiary" },
  ]

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr)
    return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
  }

  const statusIcon = (status: string) => {
    switch (status) {
      case "baru": return { icon: "warning", color: "error" }
      case "diproses": return { icon: "pending", color: "secondary" }
      case "selesai": return { icon: "check_circle", color: "primary" }
      default: return { icon: "info", color: "primary" }
    }
  }

  return (
    <div className="flex flex-col gap-10">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Dashboard <span className="text-primary">Overview.</span></h2>
        <p className="text-sm text-muted-foreground mt-1">
          Selamat datang di panel admin SIDARA. Berikut adalah ringkasan data terbaru.
        </p>
      </div>

      <div className="grid gap-6 grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4">
        {statCards.map((stat, i) => (
          <Card key={i} className="bg-white border border-surface-variant/50 shadow-sm rounded-md hover:-translate-y-1 transition-transform duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-5 pt-5">
              <CardTitle className="font-medium text-sm font-semibold text-on-surface-variant">{stat.title}</CardTitle>
              <div className={`w-8 h-8 rounded-md bg-${stat.color}/10 flex items-center justify-center text-${stat.color}`}>
                <span className="material-symbols-outlined text-[16px]">{stat.icon}</span>
              </div>
            </CardHeader>
            <CardContent className="px-5 pb-5">
              <div className={`font-sans font-bold text-3xl tracking-tight ${stat.color === 'error' ? 'text-error' : 'text-on-surface'}`}>{stat.value}</div>
              <p className={`font-label-sm text-xs mt-1 font-medium text-${stat.color} line-clamp-1`}>{stat.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 bg-white border border-surface-variant/50 shadow-sm rounded-md overflow-hidden">
          <CardHeader className="pb-4 border-b border-surface-variant/50 px-8 pt-8 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="font-title-md text-[18px] text-on-surface">Indikator Performa</CardTitle>
              <CardDescription className="font-body-md text-on-surface-variant mt-1">Status rasio penyelesaian laporan & publikasi.</CardDescription>
            </div>
            <span className="material-symbols-outlined text-3xl text-surface-variant">monitoring</span>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            {/* Berita Progress */}
            <div>
              <div className="flex justify-between items-end mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined text-[16px]">newspaper</span>
                  </div>
                  <div>
                    <h4 className="font-title-md text-[16px] text-on-surface">Rasio Berita Dipublikasikan</h4>
                    <p className="text-xs text-on-surface-variant">Dari total {stats.totalBerita} draf berita</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-sans font-bold text-2xl text-primary">{Math.round((stats.beritaPublished / Math.max(stats.totalBerita, 1)) * 100)}%</span>
                </div>
              </div>
              <div className="w-full bg-surface-bright rounded-full h-4 overflow-hidden border border-surface-variant/30">
                <div 
                  className="bg-primary h-full rounded-full transition-all duration-1000" 
                  style={{ width: `${(stats.beritaPublished / Math.max(stats.totalBerita, 1)) * 100}%` }} 
                />
              </div>
            </div>

            {/* Pengaduan Progress */}
            <div>
              <div className="flex justify-between items-end mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-md bg-error/10 flex items-center justify-center text-error">
                    <span className="material-symbols-outlined text-[16px]">mark_email_unread</span>
                  </div>
                  <div>
                    <h4 className="font-title-md text-[16px] text-on-surface">Tingkat Penyelesaian Pengaduan</h4>
                    <p className="text-xs text-on-surface-variant">{stats.totalPengaduan - stats.pengaduanBaru} dari {stats.totalPengaduan} laporan ditangani</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-sans font-bold text-2xl text-error">{Math.round(((stats.totalPengaduan - stats.pengaduanBaru) / Math.max(stats.totalPengaduan, 1)) * 100)}%</span>
                </div>
              </div>
              <div className="w-full bg-surface-bright rounded-full h-4 overflow-hidden border border-surface-variant/30">
                <div 
                  className="bg-error h-full rounded-full transition-all duration-1000" 
                  style={{ width: `${((stats.totalPengaduan - stats.pengaduanBaru) / Math.max(stats.totalPengaduan, 1)) * 100}%` }} 
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-surface-variant/40">
                <div className="flex items-center gap-4 p-4 rounded-md bg-surface-bright border border-surface-variant/30">
                  <div className="w-10 h-10 rounded-md bg-secondary/10 flex items-center justify-center text-secondary">
                    <span className="material-symbols-outlined">image</span>
                  </div>
                  <div>
                    <p className="font-sans font-bold text-xl text-on-surface">{stats.totalGaleri}</p>
                    <p className="font-label-sm text-[11px] text-on-surface-variant uppercase tracking-wider">Album Galeri</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 rounded-md bg-surface-bright border border-surface-variant/30">
                  <div className="w-10 h-10 rounded-md bg-tertiary/10 flex items-center justify-center text-tertiary">
                    <span className="material-symbols-outlined">event</span>
                  </div>
                  <div>
                    <p className="font-sans font-bold text-xl text-on-surface">{stats.totalAgenda}</p>
                    <p className="font-label-sm text-[11px] text-on-surface-variant uppercase tracking-wider">Agenda Aktif</p>
                  </div>
                </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="col-span-3 bg-white border border-surface-variant/50 shadow-sm rounded-md overflow-hidden">
          <CardHeader className="pb-4 border-b border-surface-variant/50 px-8 pt-8">
            <CardTitle className="font-title-md text-[18px] text-on-surface">Pengaduan Terbaru</CardTitle>
            <CardDescription className="font-body-md text-on-surface-variant">Daftar laporan warga terkini.</CardDescription>
          </CardHeader>
          <CardContent className="p-8">
            <div className="space-y-4">
              {stats.recentPengaduan.map((item, index) => {
                const si = statusIcon(item.status)
                return (
                  <div key={index} className="flex items-center gap-5 p-4 rounded-md hover:bg-surface-bright transition-colors cursor-pointer group border border-transparent hover:border-surface-variant/30">
                    <div className={`w-12 h-12 rounded-md bg-${si.color}/5 flex items-center justify-center shrink-0 group-hover:bg-${si.color}/10 transition-colors`}>
                      <span className={`material-symbols-outlined text-${si.color}`}>{si.icon}</span>
                    </div>
                    <div className="space-y-1 flex-1 overflow-hidden">
                      <p className="font-medium text-sm text-on-surface truncate group-hover:text-primary transition-colors">{item.name}</p>
                      <p className="font-body-md text-[13px] text-on-surface-variant truncate">{item.title}</p>
                    </div>
                    <div className={`font-label-sm text-[11px] whitespace-nowrap px-3 py-1.5 rounded-full capitalize bg-${si.color}/10 text-${si.color}`}>
                      {item.status}
                    </div>
                  </div>
                )
              })}
              {stats.recentPengaduan.length === 0 && (
                <div className="text-center py-8 text-on-surface-variant">
                  <span className="material-symbols-outlined text-4xl opacity-30 mb-2">inbox</span>
                  <p className="font-medium text-sm">Belum ada pengaduan</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-white border border-surface-variant/50 shadow-sm rounded-md overflow-hidden">
        <CardHeader className="pb-6 border-b border-surface-variant/50 px-8 pt-8 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="font-title-md text-[20px] text-on-surface">Berita Terbaru</CardTitle>
            <CardDescription className="font-body-md text-on-surface-variant mt-1">Artikel berita publik terkini.</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow >
                <TableHead className="w-[160px] pl-8">Status</TableHead>
                <TableHead >Judul Artikel</TableHead>
                <TableHead >Kategori</TableHead>
                <TableHead className="text-right pr-8">Tanggal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stats.recentBerita.map((item) => (
                <TableRow key={item.id} className="border-surface-variant/50 hover:bg-surface-bright transition-colors h-20">
                  <TableCell className="pl-8">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 px-3 py-1.5 text-xs bg-primary/10 text-primary">
                      <span className="material-symbols-outlined text-[16px]">check_circle</span>
                      Published
                    </span>
                  </TableCell>
                  <TableCell className="font-medium text-sm text-on-surface">{item.title}</TableCell>
                  <TableCell>
                    <span className="bg-surface-container px-3 py-1.5 rounded-full text-xs text-on-surface-variant">{item.category}</span>
                  </TableCell>
                  <TableCell className="text-right text-[13px] text-on-surface-variant pr-8">{formatDate(item.date)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
