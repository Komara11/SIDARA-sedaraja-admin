import { readData, type Berita, type Pengaduan, type GaleriItem, type AgendaItem } from '@/lib/data';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const [berita, pengaduan, galeri, agenda, potensi, informasi, surat, demografi] = await Promise.all([
      readData<Berita[]>('berita.json'),
      readData<Pengaduan[]>('pengaduan.json'),
      readData<GaleriItem[]>('galeri.json'),
      readData<AgendaItem[]>('agenda.json'),
      readData<any[]>('potensi.json').catch(() => []),
      readData<any[]>('informasi-resmi.json').catch(() => []),
      readData<any[]>('surat.json').catch(() => []),
      readData<any>('demografi.json').catch(() => null),
    ]);

    const stats = {
      totalBerita: berita.length,
      beritaPublished: berita.filter((b) => b.status === 'published').length,
      totalPengaduan: pengaduan.length,
      pengaduanBaru: pengaduan.filter((p) => p.status === 'baru').length,
      pengaduanDiproses: pengaduan.filter((p) => p.status === 'diproses').length,
      pengaduanSelesai: pengaduan.filter((p) => p.status === 'selesai').length,
      totalGaleri: galeri.length,
      totalAgenda: agenda.length,
      totalPotensi: potensi.length,
      totalInformasi: informasi.length,
      totalSurat: surat.length,
      totalPenduduk: demografi?.total || 0,
      recentPengaduan: pengaduan.slice(0, 4),
      recentBerita: berita.filter((b) => b.status === 'published').slice(0, 3),
    };

    return NextResponse.json(stats);
  } catch {
    return NextResponse.json({ error: 'Gagal memuat statistik' }, { status: 500 });
  }
}
