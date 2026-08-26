"use client"

import { useEffect, useState } from "react"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

interface Template {
  id: string;
  name: string;
  url: string;
}

interface Arsip {
  id: string;
  nik: string;
  nama: string;
  jenis_surat: string;
  tanggal: string;
  filename: string;
}

export default function LayananSuratPage() {
  const [activeTab, setActiveTab] = useState<"arsip" | "template">("arsip")
  const [templates, setTemplates] = useState<Template[]>([])
  const [arsipData, setArsipData] = useState<Arsip[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [filterPeriode, setFilterPeriode] = useState("semua")

  const downloadCSV = () => {
    const headers = ["No", "Tanggal", "Nama", "NIK", "Jenis Surat"];
    const rows = finalArsip.map((item, index) => [
      index + 1,
      `"${formatDate(item.tanggal).replace(/"/g, '""')}"`,
      `"${item.nama.replace(/"/g, '""')}"`,
      `="${item.nik}"`,
      `"${item.jenis_surat.replace(/"/g, '""')}"`
    ]);
    
    const BOM = "\uFEFF";
    const csvContent = BOM + [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Laporan_Arsip_${filterPeriode}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resTemplates, resArsip] = await Promise.all([
        fetch("/api/templates"),
        fetch("/api/arsip")
      ]);
      const dataTemplates = await resTemplates.json();
      const dataArsip = await resArsip.json();
      
      setTemplates(Array.isArray(dataTemplates) ? dataTemplates : []);
      setArsipData(Array.isArray(dataArsip) ? dataArsip : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchData() }, [])

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.endsWith('.docx')) {
      alert("Hanya file .docx yang diperbolehkan");
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/templates', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.success) {
        fetchData();
      } else {
        alert(data.error || 'Gagal mengupload template');
      }
    } catch (err) {
      console.error(err);
      alert('Gagal mengupload template');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  const handleDeleteTemplate = async (name: string) => {
    if (!confirm(`Hapus template ${name}?`)) return
    await fetch(`/api/templates?name=${encodeURIComponent(name)}`, { method: "DELETE" })
    fetchData()
  }

  const handleDeleteArsip = async (id: string) => {
    if (!confirm(`Hapus arsip permohonan ini?`)) return
    await fetch(`/api/arsip?id=${id}`, { method: "DELETE" })
    fetchData()
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  const filteredTemplates = templates.filter((t) => t.name.toLowerCase().includes(search.toLowerCase()))
  
  const today = new Date();
  const finalArsip = arsipData.filter((a) => {
    const matchesSearch = a.nama.toLowerCase().includes(search.toLowerCase()) || a.nik.includes(search) || a.jenis_surat.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    
    if (filterPeriode === "semua") return true;
    
    const itemDate = new Date(a.tanggal);
    if (filterPeriode === "harian") {
      return itemDate.toDateString() === today.toDateString();
    }
    if (filterPeriode === "bulanan") {
      return itemDate.getMonth() === today.getMonth() && itemDate.getFullYear() === today.getFullYear();
    }
    if (filterPeriode === "tahunan") {
      return itemDate.getFullYear() === today.getFullYear();
    }
    return true;
  });

  if (loading) return <div className="flex items-center justify-center h-full"><span className="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span></div>

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Layanan <span className="text-primary">Surat.</span></h2>
          <p className="text-sm text-muted-foreground mt-1">Kelola arsip permohonan surat warga dan template cetak (.docx).</p>
        </div>
        {activeTab === "template" && (
          <div>
            <input type="file" accept=".docx" onChange={handleFileChange} className="hidden" id="upload-template" disabled={uploading} />
            <label htmlFor="upload-template" className={`cursor-pointer inline-flex items-center justify-center gap-3 bg-primary hover:bg-primary-container text-white font-medium text-sm rounded-md h-9 px-4 shadow-sm transition-all active:scale-95 group ${uploading ? 'opacity-70 pointer-events-none' : ''}`}>
              {uploading ? (
                <span className="material-symbols-outlined animate-spin text-[16px]">progress_activity</span>
              ) : (
                <span className="material-symbols-outlined text-[16px] group-hover:-translate-y-1 transition-transform">upload_file</span>
              )}
              {uploading ? 'Mengunggah...' : 'Unggah Template (.docx)'}
            </label>
          </div>
        )}
      </div>

      <div className="flex gap-6 border-b border-surface-variant/50">
        <button 
          onClick={() => setActiveTab("arsip")} 
          className={`pb-3 text-sm font-medium transition-colors ${activeTab === 'arsip' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'}`}
        >
          Arsip Permohonan
        </button>
        <button 
          onClick={() => setActiveTab("template")} 
          className={`pb-3 text-sm font-medium transition-colors ${activeTab === 'template' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'}`}
        >
          Template Surat
        </button>
      </div>

      <div className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative w-full sm:max-w-md">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant/70 text-[18px]">search</span>
            <Input 
              placeholder={activeTab === "arsip" ? "Cari nama, NIK, jenis surat..." : "Cari nama file template..."} 
              value={search} 
              onChange={(e) => setSearch(e.target.value)} 
              className="pl-12 h-9 rounded-md bg-white border-surface-variant/50 focus-visible:ring-primary focus-visible:border-primary text-sm" 
            />
          </div>
          {activeTab === "arsip" && (
            <div className="flex gap-3 items-center w-full sm:w-auto">
              <select 
                value={filterPeriode} 
                onChange={(e) => setFilterPeriode(e.target.value)}
                className="h-9 rounded-md bg-white border border-surface-variant/50 px-3 text-sm focus:outline-none focus:border-primary"
              >
                <option value="semua">Semua Waktu</option>
                <option value="harian">Hari Ini</option>
                <option value="bulanan">Bulan Ini</option>
                <option value="tahunan">Tahun Ini</option>
              </select>
              <Button onClick={downloadCSV} variant="outline" className="h-9 text-sm">
                <span className="material-symbols-outlined mr-2 text-[16px]">file_download</span>
                Unduh CSV
              </Button>
            </div>
          )}
          <div className="text-xs text-muted-foreground w-full sm:w-auto mt-2 sm:mt-0">
            {activeTab === "arsip" ? `${finalArsip.length} arsip` : `${filteredTemplates.length} template`}
          </div>
        </div>
        
        <div className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                {activeTab === "arsip" ? (
                  <>
                    <TableHead className="w-[50px] text-center">No.</TableHead>
                    <TableHead className="w-[180px]">Tanggal Permohonan</TableHead>
                    <TableHead>Nama Pemohon</TableHead>
                    <TableHead>NIK</TableHead>
                    <TableHead>Jenis Surat</TableHead>
                    <TableHead className="w-[120px] text-center">Aksi</TableHead>
                  </>
                ) : (
                  <>
                    <TableHead className="w-[80px]">Format</TableHead>
                    <TableHead>Nama File</TableHead>
                    <TableHead className="w-[120px] text-center">Aksi</TableHead>
                  </>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {activeTab === "arsip" ? (
                <>
                  {finalArsip.map((item, index) => (
                    <TableRow key={item.id} className="group">
                      <TableCell className="text-center text-sm font-medium text-muted-foreground">{index + 1}</TableCell>
                      <TableCell className="text-[13px] text-muted-foreground">{formatDate(item.tanggal)}</TableCell>
                      <TableCell className="font-medium text-sm text-foreground group-hover:text-primary transition-colors">{item.nama}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{item.nik}</TableCell>
                      <TableCell>
                        <span className="bg-surface-variant/30 border border-surface-variant/50 px-2.5 py-1 rounded-md text-[12px] font-medium text-muted-foreground">{item.jenis_surat}</span>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <a href={`/api/arsip/download/${item.filename}`} download className="h-8 w-8 rounded-md bg-surface-variant/30 flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-colors shadow-sm" title="Unduh Arsip">
                            <span className="material-symbols-outlined text-[16px]">download</span>
                          </a>
                          <button onClick={() => handleDeleteArsip(item.id)} className="h-8 w-8 rounded-md bg-surface-variant/30 flex items-center justify-center text-destructive hover:bg-destructive hover:text-white transition-colors shadow-sm" title="Hapus Arsip">
                            <span className="material-symbols-outlined text-[16px]">delete</span>
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {finalArsip.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-12 text-muted-foreground text-sm">
                        Belum ada arsip permohonan surat warga.
                      </TableCell>
                    </TableRow>
                  )}
                </>
              ) : (
                <>
                  {filteredTemplates.map((item) => (
                    <TableRow key={item.id} className="group">
                      <TableCell>
                        <div className="w-8 h-8 rounded-md bg-blue-500/10 flex items-center justify-center text-blue-600">
                          <span className="material-symbols-outlined text-[16px]">description</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium text-sm text-foreground group-hover:text-primary transition-colors">{item.name}</TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleDeleteTemplate(item.name)} className="h-8 w-8 rounded-md bg-surface-variant/30 flex items-center justify-center text-destructive hover:bg-destructive hover:text-white transition-colors shadow-sm" title="Hapus Template">
                            <span className="material-symbols-outlined text-[16px]">delete</span>
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredTemplates.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-12 text-muted-foreground text-sm">
                        Tidak ada template surat yang ditemukan.
                      </TableCell>
                    </TableRow>
                  )}
                </>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}
