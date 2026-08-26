"use client"

import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const TABS = [
  { id: "header", label: "Header", icon: "menu" },
  { id: "hero", label: "Hero", icon: "flag" },
  { id: "pemerintahan", label: "Pemerintahan", icon: "account_balance" },
  { id: "kelembagaan", label: "Kelembagaan", icon: "groups" },
  { id: "galeri", label: "Galeri", icon: "imagesmode" },
  { id: "demografi", label: "Demografi", icon: "pie_chart" },
  { id: "transparansi", label: "Transparansi", icon: "account_balance_wallet" },
  { id: "potensi", label: "Potensi", icon: "storefront" },
  { id: "agenda", label: "Agenda", icon: "event" },
  { id: "berita", label: "Berita", icon: "newspaper" },
  { id: "stats", label: "Statistik", icon: "bar_chart" },
  { id: "profilSingkat", label: "Profil Singkat", icon: "auto_awesome" },
  { id: "beritaSection", label: "Section Berita", icon: "article" },
  { id: "petaLokasi", label: "Peta Lokasi", icon: "map" },
  { id: "profil", label: "Profil Desa", icon: "info" },
  { id: "footer", label: "Footer", icon: "bottom_navigation" },
]

export default function HalamanPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState("header")
  const [toast, setToast] = useState("")

  useEffect(() => {
    fetch("/api/halaman").then(r => r.json()).then(d => { setData(d); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  const save = async () => {
    setSaving(true)
    await fetch("/api/halaman", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
    setSaving(false)
    setToast("Berhasil disimpan!")
    setTimeout(() => setToast(""), 3000)
  }

  const u = (path: string, value: any) => {
    setData((prev: any) => {
      const copy = JSON.parse(JSON.stringify(prev))
      const keys = path.split(".")
      let obj = copy
      for (let i = 0; i < keys.length - 1; i++) {
        const k = isNaN(Number(keys[i])) ? keys[i] : Number(keys[i])
        obj = obj[k]
      }
      const lastKey = isNaN(Number(keys[keys.length - 1])) ? keys[keys.length - 1] : Number(keys[keys.length - 1])
      obj[lastKey] = value
      return copy
    })
  }

  if (loading || !data) return <div className="flex items-center justify-center h-full"><span className="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span></div>

  const Field = ({ label, value, onChange, textarea, placeholder }: { label: string; value: string; onChange: (v: string) => void; textarea?: boolean; placeholder?: string }) => (
    <div>
      <label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">{label}</label>
      {textarea ? (
        <textarea value={value || ""} onChange={e => onChange(e.target.value)} rows={3} placeholder={placeholder} className="w-full px-4 py-3 rounded-md bg-surface-bright border border-surface-variant/50 font-body-md text-[15px] resize-none focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" />
      ) : (
        <Input value={value || ""} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="h-12 rounded-md bg-surface-bright border-surface-variant/50" />
      )}
    </div>
  )

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Halaman <span className="text-primary">Publik.</span></h2>
          <p className="text-sm text-muted-foreground mt-1">Edit semua konten yang tampil di website publik.</p>
        </div>
        <Button onClick={save} disabled={saving} className="bg-primary hover:bg-primary-container text-white font-medium text-sm rounded-md h-9 px-4 shadow-sm">
          {saving ? <span className="material-symbols-outlined animate-spin mr-2">progress_activity</span> : <span className="material-symbols-outlined mr-2">save</span>}
          {saving ? "Menyimpan..." : "Simpan Perubahan"}
        </Button>
      </div>

      {toast && (
        <div className="bg-primary/10 border border-primary/20 text-primary px-6 py-3 rounded-md text-sm flex items-center gap-2 animate-in fade-in">
          <span className="material-symbols-outlined text-[18px]">check_circle</span> {toast}
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex gap-2 flex-wrap bg-white p-2 rounded-md border border-surface-variant/50 shadow-sm">
        {TABS.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2 px-4 py-2.5 rounded-md font-title-md text-[13px] transition-all ${activeTab === tab.id ? "bg-primary text-white shadow-md" : "text-on-surface-variant hover:bg-surface-bright"}`}>
            <span className="material-symbols-outlined text-[18px]">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB: Header */}
      {activeTab === "header" && (
        <Card className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
          <CardContent className="p-8 space-y-6">
            <h3 className="font-title-md text-2xl text-on-surface flex items-center gap-3"><span className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center text-primary"><span className="material-symbols-outlined">menu</span></span>Header & Navigasi</h3>
            <Field label="Nama Brand" value={data.header?.brandName} onChange={v => u("header.brandName", v)} />
            <Field label="Subtitle Brand" value={data.header?.brandSubtitle} onChange={v => u("header.brandSubtitle", v)} />
            <Field label="Path Logo" value={data.header?.logoPath} onChange={v => u("header.logoPath", v)} placeholder="/images/logo.png" />
          </CardContent>
        </Card>
      )}

      {/* TAB: Hero */}
      {activeTab === "hero" && (
        <div className="space-y-8">
          <Card className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
            <CardContent className="p-8 space-y-6">
              <h3 className="font-title-md text-2xl text-on-surface flex items-center gap-3"><span className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center text-primary"><span className="material-symbols-outlined">flag</span></span>Hero Section</h3>
              <Field label="Subtitle Hero" value={data.hero?.subtitle} onChange={v => u("hero.subtitle", v)} textarea />
              <div className="grid grid-cols-2 gap-4">
                <Field label="Label CTA Utama" value={data.hero?.ctaPrimary?.label} onChange={v => u("hero.ctaPrimary.label", v)} />
                <Field label="Link CTA Utama" value={data.hero?.ctaPrimary?.link} onChange={v => u("hero.ctaPrimary.link", v)} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Label CTA Sekunder" value={data.hero?.ctaSecondary?.label} onChange={v => u("hero.ctaSecondary.label", v)} />
                <Field label="Link CTA Sekunder" value={data.hero?.ctaSecondary?.link} onChange={v => u("hero.ctaSecondary.link", v)} />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
            <CardContent className="p-8 space-y-6">
              <h3 className="font-title-md text-xl text-on-surface">Gambar Hero</h3>
              {data.hero?.images?.map((img: string, i: number) => (
                <Field key={i} label={`Gambar ${i + 1}`} value={img} onChange={v => u(`hero.images.${i}`, v)} placeholder="/images/hero/..." />
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {/* NEW TABS */}
      {activeTab === "pemerintahan" && (
        <Card className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
          <CardContent className="p-8 space-y-6">
            <h3 className="font-title-md text-2xl text-on-surface flex items-center gap-3"><span className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center text-primary"><span className="material-symbols-outlined">account_balance</span></span>Pemerintahan</h3>
            <Field label="Judul Hero" value={data.pemerintahan?.heroTitle} onChange={v => u("pemerintahan.heroTitle", v)} />
            <Field label="Highlight di Judul Hero" value={data.pemerintahan?.heroTitleHighlight} onChange={v => u("pemerintahan.heroTitleHighlight", v)} />
            <Field label="Deskripsi Hero" value={data.pemerintahan?.heroDescription} onChange={v => u("pemerintahan.heroDescription", v)} textarea />
            <div className="grid grid-cols-2 gap-4">
              <Field label="Label Tab Bagan" value={data.pemerintahan?.tabBaganLabel} onChange={v => u("pemerintahan.tabBaganLabel", v)} />
              <Field label="Label Tab Detail" value={data.pemerintahan?.tabDetailLabel} onChange={v => u("pemerintahan.tabDetailLabel", v)} />
            </div>
            <hr className="border-surface-variant/30" />
            <h3 className="font-title-md text-xl text-on-surface">Maklumat Pelayanan</h3>
            <Field label="Badge Maklumat" value={data.pemerintahan?.maklumatBadge} onChange={v => u("pemerintahan.maklumatBadge", v)} />
            <Field label="Judul Maklumat" value={data.pemerintahan?.maklumatTitle} onChange={v => u("pemerintahan.maklumatTitle", v)} />
            <Field label="Deskripsi Maklumat" value={data.pemerintahan?.maklumatDescription} onChange={v => u("pemerintahan.maklumatDescription", v)} textarea />
            <Field label="Teks Tombol Maklumat" value={data.pemerintahan?.maklumatBtnText} onChange={v => u("pemerintahan.maklumatBtnText", v)} />
          </CardContent>
        </Card>
      )}

      {activeTab === "kelembagaan" && (
        <Card className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
          <CardContent className="p-8 space-y-6">
            <h3 className="font-title-md text-2xl text-on-surface flex items-center gap-3"><span className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center text-primary"><span className="material-symbols-outlined">groups</span></span>Kelembagaan</h3>
            <Field label="Judul Hero" value={data.kelembagaan?.heroTitle} onChange={v => u("kelembagaan.heroTitle", v)} />
            <Field label="Highlight di Judul Hero" value={data.kelembagaan?.heroTitleHighlight} onChange={v => u("kelembagaan.heroTitleHighlight", v)} />
            <Field label="Deskripsi Hero" value={data.kelembagaan?.heroDescription} onChange={v => u("kelembagaan.heroDescription", v)} textarea />
          </CardContent>
        </Card>
      )}

      {activeTab === "galeri" && (
        <Card className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
          <CardContent className="p-8 space-y-6">
            <h3 className="font-title-md text-2xl text-on-surface flex items-center gap-3"><span className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center text-primary"><span className="material-symbols-outlined">imagesmode</span></span>Galeri</h3>
            <Field label="Judul Hero" value={data.galeri?.heroTitle} onChange={v => u("galeri.heroTitle", v)} />
            <Field label="Highlight di Judul Hero" value={data.galeri?.heroTitleHighlight} onChange={v => u("galeri.heroTitleHighlight", v)} />
            <Field label="Deskripsi Hero" value={data.galeri?.heroDescription} onChange={v => u("galeri.heroDescription", v)} textarea />
          </CardContent>
        </Card>
      )}

      {activeTab === "demografi" && (
        <Card className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
          <CardContent className="p-8 space-y-6">
            <h3 className="font-title-md text-2xl text-on-surface flex items-center gap-3"><span className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center text-primary"><span className="material-symbols-outlined">pie_chart</span></span>Demografi</h3>
            <Field label="Judul Hero" value={data.demografi?.heroTitle} onChange={v => u("demografi.heroTitle", v)} />
            <Field label="Highlight di Judul Hero" value={data.demografi?.heroTitleHighlight} onChange={v => u("demografi.heroTitleHighlight", v)} />
            <Field label="Deskripsi Hero" value={data.demografi?.heroDescription} onChange={v => u("demografi.heroDescription", v)} textarea />
            <hr className="border-surface-variant/30" />
            <h3 className="font-title-md text-xl text-on-surface">Label Grafik</h3>
            <Field label="Judul Grafik Usia" value={data.demografi?.chartUsiaLabel} onChange={v => u("demografi.chartUsiaLabel", v)} />
            <Field label="Deskripsi Grafik Usia" value={data.demografi?.chartUsiaDesc} onChange={v => u("demografi.chartUsiaDesc", v)} textarea />
            <Field label="Judul Grafik Pendidikan" value={data.demografi?.chartPendidikanLabel} onChange={v => u("demografi.chartPendidikanLabel", v)} />
            <Field label="Judul Grafik Pekerjaan" value={data.demografi?.chartPekerjaanLabel} onChange={v => u("demografi.chartPekerjaanLabel", v)} />
          </CardContent>
        </Card>
      )}

      {activeTab === "transparansi" && (
        <Card className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
          <CardContent className="p-8 space-y-6">
            <h3 className="font-title-md text-2xl text-on-surface flex items-center gap-3"><span className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center text-primary"><span className="material-symbols-outlined">account_balance_wallet</span></span>Transparansi</h3>
            <Field label="Judul Hero" value={data.transparansi?.heroTitle} onChange={v => u("transparansi.heroTitle", v)} />
            <Field label="Highlight di Judul Hero" value={data.transparansi?.heroTitleHighlight} onChange={v => u("transparansi.heroTitleHighlight", v)} />
            <Field label="Deskripsi Hero" value={data.transparansi?.heroDescription} onChange={v => u("transparansi.heroDescription", v)} textarea />
            <Field label="Teks Informasi / Disclaimer" value={data.transparansi?.infoText} onChange={v => u("transparansi.infoText", v)} textarea />
            <hr className="border-surface-variant/30" />
            <h3 className="font-title-md text-xl text-on-surface">Label Grafik</h3>
            <Field label="Judul Pendapatan" value={data.transparansi?.chartPendapatanLabel} onChange={v => u("transparansi.chartPendapatanLabel", v)} />
            <Field label="Judul Belanja" value={data.transparansi?.chartBelanjaLabel} onChange={v => u("transparansi.chartBelanjaLabel", v)} />
          </CardContent>
        </Card>
      )}

      {activeTab === "potensi" && (
        <Card className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
          <CardContent className="p-8 space-y-6">
            <h3 className="font-title-md text-2xl text-on-surface flex items-center gap-3"><span className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center text-primary"><span className="material-symbols-outlined">storefront</span></span>Potensi</h3>
            <Field label="Judul Hero" value={data.potensi?.heroTitle} onChange={v => u("potensi.heroTitle", v)} />
            <Field label="Highlight di Judul Hero" value={data.potensi?.heroTitleHighlight} onChange={v => u("potensi.heroTitleHighlight", v)} />
            <Field label="Deskripsi Hero" value={data.potensi?.heroDescription} onChange={v => u("potensi.heroDescription", v)} textarea />
          </CardContent>
        </Card>
      )}

      {activeTab === "agenda" && (
        <Card className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
          <CardContent className="p-8 space-y-6">
            <h3 className="font-title-md text-2xl text-on-surface flex items-center gap-3"><span className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center text-primary"><span className="material-symbols-outlined">event</span></span>Agenda</h3>
            <Field label="Judul Hero" value={data.agenda?.heroTitle} onChange={v => u("agenda.heroTitle", v)} />
            <Field label="Highlight di Judul Hero" value={data.agenda?.heroTitleHighlight} onChange={v => u("agenda.heroTitleHighlight", v)} />
            <Field label="Deskripsi Hero" value={data.agenda?.heroDescription} onChange={v => u("agenda.heroDescription", v)} textarea />
            <Field label="Label Total Agenda" value={data.agenda?.totalAgendaLabel} onChange={v => u("agenda.totalAgendaLabel", v)} />
          </CardContent>
        </Card>
      )}

      {activeTab === "berita" && (
        <Card className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
          <CardContent className="p-8 space-y-6">
            <h3 className="font-title-md text-2xl text-on-surface flex items-center gap-3"><span className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center text-primary"><span className="material-symbols-outlined">newspaper</span></span>Berita</h3>
            <Field label="Judul Hero" value={data.berita?.heroTitle} onChange={v => u("berita.heroTitle", v)} />
            <Field label="Highlight di Judul Hero" value={data.berita?.heroTitleHighlight} onChange={v => u("berita.heroTitleHighlight", v)} />
            <Field label="Deskripsi Hero" value={data.berita?.heroDescription} onChange={v => u("berita.heroDescription", v)} textarea />
          </CardContent>
        </Card>
      )}

      {/* TAB: Stats */}
      {activeTab === "stats" && (
        <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
          {data.stats?.map((stat: any, i: number) => (
            <Card key={i} className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
              <CardContent className="p-8 space-y-4">
                <h3 className="font-title-md text-lg text-on-surface flex items-center gap-3">
                  <span className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center text-primary"><span className="material-symbols-outlined">{stat.icon}</span></span>
                  Statistik {i + 1}
                </h3>
                <Field label="Icon (Material Symbols)" value={stat.icon} onChange={v => u(`stats.${i}.icon`, v)} />
                <Field label="Nilai / Angka" value={stat.count} onChange={v => u(`stats.${i}.count`, v)} />
                <Field label="Label" value={stat.label} onChange={v => u(`stats.${i}.label`, v)} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* TAB: Profil Singkat */}
      {activeTab === "profilSingkat" && (
        <div className="space-y-8">
          <Card className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
            <CardContent className="p-8 space-y-6">
              <h3 className="font-title-md text-2xl text-on-surface flex items-center gap-3"><span className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center text-primary"><span className="material-symbols-outlined">auto_awesome</span></span>Section Profil Singkat</h3>
              <Field label="Badge Label" value={data.profilSingkat?.badge} onChange={v => u("profilSingkat.badge", v)} />
              <Field label="Judul Section" value={data.profilSingkat?.title} onChange={v => u("profilSingkat.title", v)} />
              <Field label="Highlight di Judul" value={data.profilSingkat?.titleHighlight} onChange={v => u("profilSingkat.titleHighlight", v)} />
              <Field label="Deskripsi" value={data.profilSingkat?.description} onChange={v => u("profilSingkat.description", v)} textarea />
              <Field label="Label Tombol CTA" value={data.profilSingkat?.ctaLabel} onChange={v => u("profilSingkat.ctaLabel", v)} />
            </CardContent>
          </Card>
          <h3 className="font-title-md text-xl text-on-surface">Kartu Fitur ({data.profilSingkat?.cards?.length || 0})</h3>
          <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
            {data.profilSingkat?.cards?.map((card: any, i: number) => (
              <Card key={i} className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
                <CardContent className="p-6 space-y-4">
                  <h4 className="font-title-md text-lg text-on-surface">Kartu {i + 1}</h4>
                  <Field label="Icon" value={card.icon} onChange={v => u(`profilSingkat.cards.${i}.icon`, v)} />
                  <Field label="Judul" value={card.title} onChange={v => u(`profilSingkat.cards.${i}.title`, v)} />
                  <Field label="Subtitle" value={card.subtitle} onChange={v => u(`profilSingkat.cards.${i}.subtitle`, v)} />
                  <Field label="Deskripsi" value={card.desc} onChange={v => u(`profilSingkat.cards.${i}.desc`, v)} textarea />
                  <Field label="Badge" value={card.badge} onChange={v => u(`profilSingkat.cards.${i}.badge`, v)} />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* TAB: Berita Section */}
      {activeTab === "beritaSection" && (
        <Card className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
          <CardContent className="p-8 space-y-6">
            <h3 className="font-title-md text-2xl text-on-surface flex items-center gap-3"><span className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center text-primary"><span className="material-symbols-outlined">newspaper</span></span>Section Berita</h3>
            <Field label="Judul Section" value={data.beritaSection?.title} onChange={v => u("beritaSection.title", v)} />
            <Field label="Highlight di Judul" value={data.beritaSection?.titleHighlight} onChange={v => u("beritaSection.titleHighlight", v)} />
            <Field label="Subtitle" value={data.beritaSection?.subtitle} onChange={v => u("beritaSection.subtitle", v)} textarea />
            <Field label="Label Tombol CTA" value={data.beritaSection?.ctaLabel} onChange={v => u("beritaSection.ctaLabel", v)} />
          </CardContent>
        </Card>
      )}

      {/* TAB: Peta Lokasi */}
      {activeTab === "petaLokasi" && (
        <Card className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
          <CardContent className="p-8 space-y-6">
            <h3 className="font-title-md text-2xl text-on-surface flex items-center gap-3"><span className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center text-primary"><span className="material-symbols-outlined">map</span></span>Peta Lokasi</h3>
            <Field label="Judul" value={data.petaLokasi?.title} onChange={v => u("petaLokasi.title", v)} />
            <Field label="Deskripsi" value={data.petaLokasi?.description} onChange={v => u("petaLokasi.description", v)} textarea />
            <Field label="Jam Operasional" value={data.petaLokasi?.jamOperasional} onChange={v => u("petaLokasi.jamOperasional", v)} />
            <Field label="Google Maps Embed URL" value={data.petaLokasi?.mapEmbedUrl} onChange={v => u("petaLokasi.mapEmbedUrl", v)} textarea />
          </CardContent>
        </Card>
      )}

      {/* TAB: Profil Desa */}
      {activeTab === "profil" && (
        <div className="space-y-8">
          <Card className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
            <CardContent className="p-8 space-y-6">
              <h3 className="font-title-md text-2xl text-on-surface flex items-center gap-3"><span className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center text-primary"><span className="material-symbols-outlined">info</span></span>Hero Profil</h3>
              <Field label="Judul Hero" value={data.profil?.heroTitle} onChange={v => u("profil.heroTitle", v)} />
              <Field label="Highlight di Judul" value={data.profil?.heroTitleHighlight} onChange={v => u("profil.heroTitleHighlight", v)} />
              <Field label="Deskripsi Hero" value={data.profil?.heroDescription} onChange={v => u("profil.heroDescription", v)} textarea />
            </CardContent>
          </Card>
          <Card className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
            <CardContent className="p-8 space-y-6">
              <h3 className="font-title-md text-xl text-on-surface">Sejarah Desa</h3>
              <Field label="URL Gambar Sejarah" value={data.profil?.sejarahImage} onChange={v => u("profil.sejarahImage", v)} />
              <Field label="Badge Label" value={data.profil?.sejarahBadge} onChange={v => u("profil.sejarahBadge", v)} />
              <Field label="Judul Sejarah" value={data.profil?.sejarahTitle} onChange={v => u("profil.sejarahTitle", v)} />
              <Field label="Highlight" value={data.profil?.sejarahTitleHighlight} onChange={v => u("profil.sejarahTitleHighlight", v)} />
              {data.profil?.sejarahParagraphs?.map((p: string, i: number) => (
                <Field key={i} label={`Paragraf ${i + 1}`} value={p} onChange={v => u(`profil.sejarahParagraphs.${i}`, v)} textarea />
              ))}
            </CardContent>
          </Card>
          <Card className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
            <CardContent className="p-8 space-y-6">
              <h3 className="font-title-md text-xl text-on-surface">Visi</h3>
              <Field label="Teks Visi" value={data.profil?.visi} onChange={v => u("profil.visi", v)} textarea />
              <Field label="Highlight di Visi" value={data.profil?.visiHighlight} onChange={v => u("profil.visiHighlight", v)} />
            </CardContent>
          </Card>
          <h3 className="font-title-md text-xl text-on-surface">Misi ({data.profil?.misi?.length || 0})</h3>
          <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
            {data.profil?.misi?.map((m: any, i: number) => (
              <Card key={i} className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
                <CardContent className="p-6 space-y-4">
                  <Field label="Icon" value={m.icon} onChange={v => u(`profil.misi.${i}.icon`, v)} />
                  <Field label="Judul" value={m.title} onChange={v => u(`profil.misi.${i}.title`, v)} />
                  <Field label="Deskripsi" value={m.desc} onChange={v => u(`profil.misi.${i}.desc`, v)} textarea />
                </CardContent>
              </Card>
            ))}
          </div>
          <h3 className="font-title-md text-xl text-on-surface">Nilai Utama ({data.profil?.nilaiUtama?.length || 0})</h3>
          <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
            {data.profil?.nilaiUtama?.map((n: any, i: number) => (
              <Card key={i} className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
                <CardContent className="p-6 space-y-4">
                  <Field label="Judul" value={n.title} onChange={v => u(`profil.nilaiUtama.${i}.title`, v)} />
                  <Field label="Deskripsi" value={n.desc} onChange={v => u(`profil.nilaiUtama.${i}.desc`, v)} textarea />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* TAB: Footer */}
      {activeTab === "footer" && (
        <div className="space-y-8">
          <Card className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
            <CardContent className="p-8 space-y-6">
              <h3 className="font-title-md text-2xl text-on-surface flex items-center gap-3"><span className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center text-primary"><span className="material-symbols-outlined">bottom_navigation</span></span>Footer</h3>
              <Field label="Deskripsi Brand" value={data.footer?.brandDescription} onChange={v => u("footer.brandDescription", v)} textarea />
              <Field label="Teks Copyright" value={data.footer?.copyrightText} onChange={v => u("footer.copyrightText", v)} />
              <Field label="Label Sinergi" value={data.footer?.sinergiLabel} onChange={v => u("footer.sinergiLabel", v)} />
            </CardContent>
          </Card>
          <Card className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
            <CardContent className="p-8 space-y-6">
              <h3 className="font-title-md text-xl text-on-surface">Media Sosial</h3>
              <Field label="Instagram URL" value={data.footer?.socialMedia?.instagram} onChange={v => u("footer.socialMedia.instagram", v)} placeholder="https://instagram.com/..." />
              <Field label="Facebook URL" value={data.footer?.socialMedia?.facebook} onChange={v => u("footer.socialMedia.facebook", v)} placeholder="https://facebook.com/..." />
              <Field label="Youtube URL" value={data.footer?.socialMedia?.youtube} onChange={v => u("footer.socialMedia.youtube", v)} placeholder="https://youtube.com/..." />
            </CardContent>
          </Card>
          <h3 className="font-title-md text-xl text-on-surface">Item Sinergi Kolaborasi</h3>
          <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
            {data.footer?.sinergiItems?.map((item: any, i: number) => (
              <Card key={i} className="bg-white border border-surface-variant/50 shadow-sm rounded-md">
                <CardContent className="p-6 space-y-4">
                  <Field label="Nama" value={item.name} onChange={v => u(`footer.sinergiItems.${i}.name`, v)} />
                  <Field label="Icon (Material)" value={item.icon} onChange={v => u(`footer.sinergiItems.${i}.icon`, v)} />
                  <Field label="Path Logo" value={item.logoPath} onChange={v => u(`footer.sinergiItems.${i}.logoPath`, v)} />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
