"use client";
import { useState, useEffect } from "react";
import { InformasiResmiItem } from "@/lib/data";
import { Button } from "@/components/ui/button";

export default function InformasiResmiPage() {
  const [data, setData] = useState<InformasiResmiItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<Partial<InformasiResmiItem>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch("/api/informasi-resmi");
      const json = await res.json();
      setData(json);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      let finalData = { ...formData };
      
      if (file) {
        const fileForm = new FormData();
        fileForm.append("file", file);
        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: fileForm,
        });
        const uploadJson = await uploadRes.json();
        if (uploadJson.url) {
          finalData.pdfUrl = uploadJson.url;
        }
      }

      if (!finalData.title || !finalData.category) {
        alert("Judul dan kategori wajib diisi");
        setIsSaving(false);
        return;
      }

      const method = finalData.id ? "PUT" : "POST";
      const url = finalData.id ? `/api/informasi-resmi/${finalData.id}` : "/api/informasi-resmi";
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(finalData),
      });

      if (res.ok) {
        setShowForm(false);
        setFormData({});
        setFile(null);
        fetchData();
      } else {
        alert("Gagal menyimpan data");
      }
    } catch (error) {
      console.error("Error saving data:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Yakin ingin menghapus informasi ini?")) return;
    setIsDeleting(id);
    try {
      const res = await fetch(`/api/informasi-resmi/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchData();
      } else {
        alert("Gagal menghapus data");
      }
    } catch (error) {
      console.error("Error deleting data:", error);
    } finally {
      setIsDeleting(null);
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-6xl mx-auto p-4 md:p-6 pb-24">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-xl border border-surface-variant/30 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-3xl">assignment</span>
            {showForm ? (formData.id ? "Edit Informasi Resmi" : "Tambah Informasi Resmi") : "Informasi & Surat Resmi"}
          </h1>
          <p className="text-on-surface-variant text-sm mt-1">
            {showForm ? "Isi detail informasi resmi atau surat edaran di bawah ini." : "Kelola dokumen informasi resmi dan surat edaran desa."}
          </p>
        </div>
        {!showForm && (
          <Button onClick={() => { setFormData({}); setFile(null); setShowForm(true); }} className="bg-primary hover:bg-primary-container text-white h-10 px-4 rounded-md shadow-sm">
            <span className="material-symbols-outlined mr-2 text-[18px]">add_circle</span> Tambah Dokumen
          </Button>
        )}
      </div>

      {!showForm ? (
        <div className="bg-white rounded-xl shadow-sm border border-surface-variant/30 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-surface-variant/30 text-sm font-semibold text-on-surface-variant">
                <th className="p-4 pl-6 whitespace-nowrap">Judul Dokumen</th>
                <th className="p-4 whitespace-nowrap">Kategori</th>
                <th className="p-4 whitespace-nowrap">Tanggal Dibuat</th>
                <th className="p-4 whitespace-nowrap">File</th>
                <th className="p-4 pr-6 text-right whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-on-surface-variant">
                    <span className="material-symbols-outlined animate-spin text-primary text-3xl mb-2">autorenew</span>
                    <p className="text-sm">Memuat data...</p>
                  </td>
                </tr>
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-on-surface-variant">
                    <div className="w-16 h-16 bg-surface-bright rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="material-symbols-outlined text-3xl text-on-surface-variant/50">folder_open</span>
                    </div>
                    <p className="text-sm font-medium">Belum ada dokumen</p>
                  </td>
                </tr>
              ) : (
                data.map((item) => (
                  <tr key={item.id} className="border-b border-surface-variant/20 hover:bg-surface-bright/50 transition-colors">
                    <td className="p-4 pl-6">
                      <p className="font-semibold text-on-surface">{item.title}</p>
                      <p className="text-xs text-on-surface-variant line-clamp-1 max-w-xs">{item.snippet}</p>
                    </td>
                    <td className="p-4">
                      <span className="inline-block bg-primary/10 text-primary text-[11px] font-bold px-2 py-1 rounded uppercase tracking-wider">
                        {item.category}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-on-surface-variant whitespace-nowrap">
                      {new Date(item.date).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                    <td className="p-4">
                      {item.pdfUrl ? (
                        <a href={item.pdfUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-primary hover:underline text-xs font-medium">
                          <span className="material-symbols-outlined text-[16px]">file_present</span> Lihat File
                        </a>
                      ) : (
                        <span className="text-xs text-on-surface-variant/50 italic">-</span>
                      )}
                    </td>
                    <td className="p-4 pr-6 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => { setFormData(item); setFile(null); setShowForm(true); }}
                          className="w-8 h-8 flex items-center justify-center rounded-md bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                          title="Edit"
                        >
                          <span className="material-symbols-outlined text-[18px]">edit</span>
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          disabled={isDeleting === item.id}
                          className="w-8 h-8 flex items-center justify-center rounded-md bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors disabled:opacity-50"
                          title="Hapus"
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            {isDeleting === item.id ? "hourglass_empty" : "delete"}
                          </span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-surface-variant/30 p-6 md:p-8 max-w-3xl mx-auto w-full">
          <div className="flex flex-col gap-6">
            <div>
              <label className="block text-sm font-semibold text-on-surface mb-2">Judul Surat / Dokumen</label>
              <input
                type="text"
                value={formData.title || ""}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                className="w-full h-11 px-4 rounded-md border border-surface-variant/40 bg-surface-bright focus:outline-none focus:border-primary text-sm"
                placeholder="Contoh: Surat Edaran Kerja Bakti"
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-on-surface mb-2">Kategori</label>
              <select
                value={formData.category || ""}
                onChange={e => setFormData({ ...formData, category: e.target.value })}
                className="w-full h-11 px-4 rounded-md border border-surface-variant/40 bg-surface-bright focus:outline-none focus:border-primary text-sm"
              >
                <option value="">Pilih Kategori...</option>
                <option value="Pengumuman">Pengumuman</option>
                <option value="Surat Edaran">Surat Edaran</option>
                <option value="Undangan">Undangan</option>
                <option value="Pemberitahuan">Pemberitahuan</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-on-surface mb-2">Ringkasan / Snippet</label>
              <textarea
                value={formData.snippet || ""}
                onChange={e => setFormData({ ...formData, snippet: e.target.value })}
                className="w-full p-4 rounded-md border border-surface-variant/40 bg-surface-bright focus:outline-none focus:border-primary text-sm min-h-[120px]"
                placeholder="Tuliskan ringkasan singkat isi dokumen..."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-on-surface mb-2">File Lampiran (PDF / Gambar)</label>
              <div className="flex flex-col gap-3">
                <input
                  type="file"
                  accept=".pdf, image/*"
                  onChange={e => setFile(e.target.files ? e.target.files[0] : null)}
                  className="w-full text-sm text-on-surface-variant file:mr-4 file:py-2.5 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                />
                {file && <p className="text-xs text-primary font-medium flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">check_circle</span> File siap diunggah: {file.name}</p>}
                {!file && formData.pdfUrl && (
                  <p className="text-xs text-on-surface-variant">File saat ini: <a href={formData.pdfUrl} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline">Lihat File</a></p>
                )}
              </div>
            </div>
          </div>

          <div className="mt-10 flex justify-end gap-4 pt-6 border-t border-surface-variant/30">
            <Button variant="outline" onClick={() => setShowForm(false)} className="px-6 h-11 shadow-sm font-semibold">
              Batal
            </Button>
            <Button onClick={handleSave} disabled={isSaving} className="bg-primary hover:bg-primary-container text-white px-8 h-11 shadow-sm flex items-center gap-2 font-semibold">
              {isSaving ? (
                <><span className="material-symbols-outlined animate-spin text-[18px]">autorenew</span> Menyimpan...</>
              ) : (
                <><span className="material-symbols-outlined text-[18px]">save</span> Simpan Dokumen</>
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
