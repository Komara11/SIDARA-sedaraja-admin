"use client"

import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function PengaturanPage() {
  const [settings, setSettings] = useState({
    namaDesa: "", kecamatan: "", kabupaten: "", provinsi: "", kodePos: "",
    motto: "", alamat: "", email: "", telepon: "", logo: "",
    heroImages: [] as string[]
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingSlide, setUploadingSlide] = useState(false)

  const handleSlideUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (settings.heroImages.length >= 5) {
      alert("Maksimal 5 foto slider.");
      return;
    }

    setUploadingSlide(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.url) {
        setSettings({ ...settings, heroImages: [...settings.heroImages, data.url] });
      } else {
        alert(data.error || 'Gagal mengupload gambar');
      }
    } catch (err) {
      alert('Gagal mengupload gambar');
    } finally {
      setUploadingSlide(false);
    }
  }

  const removeSlide = (index: number) => {
    const newImages = [...settings.heroImages];
    newImages.splice(index, 1);
    setSettings({ ...settings, heroImages: newImages });
  }

  const fetchData = () => { fetch("/api/settings").then(r => r.json()).then(d => { setSettings(d); setLoading(false) }) }
  useEffect(() => { fetchData() }, [])

  const handleSubmit = async () => {
    setSaving(true)
    await fetch("/api/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings) })
    setSaving(false)
    alert("Pengaturan berhasil disimpan!")
  }

  if (loading) return <div className="flex items-center justify-center h-full"><span className="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span></div>

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Pengaturan <span className="text-primary">Sistem.</span></h2>
          <p className="text-sm text-muted-foreground mt-1">Konfigurasi informasi umum desa dan preferensi aplikasi.</p>
        </div>
        <Button onClick={handleSubmit} disabled={saving} className="bg-primary hover:bg-primary-container text-white font-medium text-sm rounded-md h-9 px-4 shadow-sm">
          {saving ? <span className="material-symbols-outlined animate-spin mr-2">progress_activity</span> : <span className="material-symbols-outlined mr-2">save</span>}
          {saving ? "Menyimpan..." : "Simpan Perubahan"}
        </Button>
      </div>

      <div className="grid gap-8 grid-cols-1 lg:grid-cols-2">
        <Card className="bg-white border border-surface-variant/50 shadow-sm rounded-md overflow-hidden">
          <CardContent className="p-8">
            <h3 className="font-title-md text-2xl text-on-surface mb-6 flex items-center gap-3">
              <span className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center text-primary"><span className="material-symbols-outlined">info</span></span>
              Informasi Umum
            </h3>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Nama Desa</label><Input value={settings.namaDesa} onChange={e => setSettings({...settings, namaDesa: e.target.value})} className="h-12 rounded-md bg-surface-bright border-surface-variant/50" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Kecamatan</label><Input value={settings.kecamatan} onChange={e => setSettings({...settings, kecamatan: e.target.value})} className="h-12 rounded-md bg-surface-bright border-surface-variant/50" /></div>
                <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Kabupaten</label><Input value={settings.kabupaten} onChange={e => setSettings({...settings, kabupaten: e.target.value})} className="h-12 rounded-md bg-surface-bright border-surface-variant/50" /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Provinsi</label><Input value={settings.provinsi} onChange={e => setSettings({...settings, provinsi: e.target.value})} className="h-12 rounded-md bg-surface-bright border-surface-variant/50" /></div>
                <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Kode Pos</label><Input value={settings.kodePos} onChange={e => setSettings({...settings, kodePos: e.target.value})} className="h-12 rounded-md bg-surface-bright border-surface-variant/50" /></div>
              </div>
              <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Motto / Tagline</label><Input value={settings.motto} onChange={e => setSettings({...settings, motto: e.target.value})} className="h-12 rounded-md bg-surface-bright border-surface-variant/50" /></div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border border-surface-variant/50 shadow-sm rounded-md overflow-hidden">
          <CardContent className="p-8">
            <h3 className="font-title-md text-2xl text-on-surface mb-6 flex items-center gap-3">
              <span className="w-10 h-10 rounded-md bg-secondary/10 flex items-center justify-center text-secondary"><span className="material-symbols-outlined">contact_support</span></span>
              Kontak & Alamat
            </h3>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Alamat Lengkap</label><textarea value={settings.alamat} onChange={e => setSettings({...settings, alamat: e.target.value})} rows={3} className="w-full px-4 py-3 rounded-md bg-surface-bright border border-surface-variant/50 font-body-md text-[15px] resize-none" /></div>
              <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Email</label><Input value={settings.email} onChange={e => setSettings({...settings, email: e.target.value})} className="h-12 rounded-md bg-surface-bright border-surface-variant/50" /></div>
              <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">Telepon / WhatsApp</label><Input value={settings.telepon} onChange={e => setSettings({...settings, telepon: e.target.value})} className="h-12 rounded-md bg-surface-bright border-surface-variant/50" /></div>
              <div><label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">URL Logo (Opsional)</label><Input value={settings.logo} onChange={e => setSettings({...settings, logo: e.target.value})} className="h-12 rounded-md bg-surface-bright border-surface-variant/50" placeholder="https://" /></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-white border border-surface-variant/50 shadow-sm rounded-md overflow-hidden mt-2">
        <CardContent className="p-8">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-title-md text-2xl text-on-surface flex items-center gap-3">
              <span className="w-10 h-10 rounded-md bg-tertiary/10 flex items-center justify-center text-tertiary"><span className="material-symbols-outlined">collections</span></span>
              Foto Slider Beranda (Max 5)
            </h3>
            <span className="font-label-sm text-on-surface-variant bg-surface-container px-3 py-1 rounded-full">{settings.heroImages.length} / 5</span>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {settings.heroImages.map((img, idx) => (
              <div key={idx} className="relative aspect-[4/3] rounded-md overflow-hidden border border-surface-variant/50 group bg-surface-container-low">
                <img src={img} alt={`Slide ${idx + 1}`} className="w-full h-full object-cover" />
                <button 
                  onClick={() => removeSlide(idx)}
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-error/90 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:bg-error"
                  title="Hapus foto"
                >
                  <span className="material-symbols-outlined text-[18px]">delete</span>
                </button>
                <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/60 backdrop-blur-sm rounded text-white font-label-sm text-[10px]">
                  Slide {idx + 1}
                </div>
              </div>
            ))}
            
            {settings.heroImages.length < 5 && (
              <label className="relative aspect-[4/3] rounded-md overflow-hidden border-2 border-dashed border-primary/40 bg-primary/5 hover:bg-primary/10 transition-colors cursor-pointer flex flex-col items-center justify-center gap-2 group">
                <input type="file" accept="image/*" className="hidden" onChange={handleSlideUpload} disabled={uploadingSlide} />
                {uploadingSlide ? (
                  <span className="material-symbols-outlined animate-spin text-primary text-3xl">progress_activity</span>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-primary text-3xl group-hover:scale-110 transition-transform">add_photo_alternate</span>
                    <span className="font-title-md text-primary text-[13px]">Tambah Foto</span>
                  </>
                )}
              </label>
            )}
          </div>
          <p className="font-label-sm text-on-surface-variant mt-4 text-[12px]">Gambar otomatis dikonversi ke WebP untuk performa tinggi.</p>
        </CardContent>
      </Card>
    </div>
  )
}
