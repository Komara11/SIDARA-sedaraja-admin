import { readData, writeData, type Berita } from '@/lib/data';
import { NextResponse } from 'next/server';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const berita = await readData<Berita[]>('berita.json');
    const index = berita.findIndex((b) => b.id === id);
    if (index === -1) {
      return NextResponse.json({ error: 'Berita tidak ditemukan' }, { status: 404 });
    }
    berita[index] = { ...berita[index], ...body };
    await writeData('berita.json', berita);
    return NextResponse.json(berita[index]);
  } catch {
    return NextResponse.json({ error: 'Gagal mengupdate berita' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const berita = await readData<Berita[]>('berita.json');
    const filtered = berita.filter((b) => b.id !== id);
    if (filtered.length === berita.length) {
      return NextResponse.json({ error: 'Berita tidak ditemukan' }, { status: 404 });
    }
    await writeData('berita.json', filtered);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Gagal menghapus berita' }, { status: 500 });
  }
}
