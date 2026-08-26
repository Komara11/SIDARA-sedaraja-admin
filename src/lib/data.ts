import { promises as fs } from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), '..', 'data');

export async function readData<T>(filename: string): Promise<T> {
  const filePath = path.join(DATA_DIR, filename);
  const content = await fs.readFile(filePath, 'utf-8');
  return JSON.parse(content) as T;
}

export async function writeData<T>(filename: string, data: T): Promise<void> {
  const filePath = path.join(DATA_DIR, filename);
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

// Type definitions
export interface Berita {
  id: string;
  slug: string;
  title: string;
  category: string;
  content: string;
  snippet: string;
  image: string;
  author: string;
  date: string;
  status: 'published' | 'draft';
}

export interface Pengaduan {
  id: string;
  name: string;
  nik: string;
  phone: string;
  category: string;
  title: string;
  description: string;
  photo: string;
  status: 'baru' | 'diproses' | 'selesai';
  date: string;
}

export interface GaleriItem {
  id: string;
  title: string;
  category: string;
  date: string;
  image: string;
  span?: string;
}

export interface AgendaItem {
  id: string;
  title: string;
  date: string;
  month: string;
  year: string;
  time: string;
  location: string;
  type: string;
  status: string;
  description: string;
}

export interface LembagaItem {
  id: string;
  name: string;
  desc: string;
  icon: string;
  color: string;
  ketua: string;
  anggota: number;
}

export interface PotensiItem {
  id: string;
  name: string;
  category: string;
  image: string;
  metrics: { label: string; value: string }[];
  status: string;
  description: string;
}

export interface InformasiResmiItem {
  id: string;
  title: string;
  date: string;
  category: string;
  snippet: string;
  pdfUrl: string;
}

export interface Settings {
  namaDesa: string;
  kecamatan: string;
  kabupaten: string;
  provinsi: string;
  kodePos: string;
  motto: string;
  alamat: string;
  email: string;
  telepon: string;
  logo: string;
}

export interface User {
  id: string;
  username: string;
  password: string;
  name: string;
  role: string;
}

export interface DemografiData {
  total: number;
  lakiLaki: number;
  perempuan: number;
  kk: number;
  usia: { name: string; value: number; fill: string }[];
  pendidikan: { name: string; value: number; fill: string }[];
  pekerjaan: { name: string; value: number; fill: string }[];
}

export interface TransparansiData {
  tahun: number;
  pendapatan: { name: string; amount: number; fill: string }[];
  belanja: { name: string; amount: number; fill: string }[];
}

// Halaman Publik types
export interface HalamanCtaButton {
  label: string;
  link: string;
}

export interface HalamanStatItem {
  icon: string;
  count: string;
  label: string;
  dynamic?: boolean;
}

export interface HalamanFeatureCard {
  icon: string;
  title: string;
  subtitle: string;
  desc: string;
  badge: string;
}

export interface HalamanMisiItem {
  icon: string;
  title: string;
  desc: string;
}

export interface HalamanNilaiItem {
  title: string;
  desc: string;
}

export interface HalamanSinergiItem {
  name: string;
  icon: string;
  logoPath: string;
}

export interface HalamanData {
  header: {
    brandName: string;
    brandSubtitle: string;
    logoPath: string;
  };
  hero: {
    subtitle: string;
    ctaPrimary: HalamanCtaButton;
    ctaSecondary: HalamanCtaButton;
    images: string[];
  };
  stats: HalamanStatItem[];
  profilSingkat: {
    badge: string;
    title: string;
    titleHighlight: string;
    description: string;
    ctaLabel: string;
    cards: HalamanFeatureCard[];
  };
  beritaSection: {
    title: string;
    titleHighlight: string;
    subtitle: string;
    ctaLabel: string;
  };
  petaLokasi: {
    title: string;
    description: string;
    jamOperasional: string;
    mapEmbedUrl: string;
  };
  profil: {
    heroTitle: string;
    heroTitleHighlight: string;
    heroDescription: string;
    sejarahImage: string;
    sejarahBadge: string;
    sejarahTitle: string;
    sejarahTitleHighlight: string;
    sejarahParagraphs: string[];
    visi: string;
    visiHighlight: string;
    misi: HalamanMisiItem[];
    nilaiUtama: HalamanNilaiItem[];
  };
  pemerintahan: {
    heroTitle: string;
    heroTitleHighlight: string;
    heroDescription: string;
    tabBaganLabel: string;
    tabDetailLabel: string;
    maklumatBadge: string;
    maklumatTitle: string;
    maklumatDescription: string;
    maklumatBtnText: string;
  };
  kelembagaan: {
    heroTitle: string;
    heroTitleHighlight: string;
    heroDescription: string;
  };
  galeri: {
    heroTitle: string;
    heroTitleHighlight: string;
    heroDescription: string;
  };
  demografi: {
    heroTitle: string;
    heroTitleHighlight: string;
    heroDescription: string;
    chartUsiaLabel: string;
    chartUsiaDesc: string;
    chartPendidikanLabel: string;
    chartPekerjaanLabel: string;
  };
  transparansi: {
    heroTitle: string;
    heroTitleHighlight: string;
    heroDescription: string;
    infoText: string;
    chartPendapatanLabel: string;
    chartBelanjaLabel: string;
  };
  potensi: {
    heroTitle: string;
    heroTitleHighlight: string;
    heroDescription: string;
  };
  agenda: {
    heroTitle: string;
    heroTitleHighlight: string;
    heroDescription: string;
    totalAgendaLabel: string;
  };
  berita: {
    heroTitle: string;
    heroTitleHighlight: string;
    heroDescription: string;
  };
  informasiResmi: {
    heroTitle: string;
    heroTitleHighlight: string;
    heroDescription: string;
  };
  footer: {
    brandDescription: string;
    socialMedia: {
      instagram: string;
      facebook: string;
      youtube: string;
    };
    copyrightText: string;
    sinergiLabel: string;
    sinergiItems: HalamanSinergiItem[];
  };
}
