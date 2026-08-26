import { readData, writeData, type GaleriItem } from '@/lib/data';
import { NextResponse } from 'next/server';

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const galeri = await readData<GaleriItem[]>('galeri.json');
    const filtered = galeri.filter((g) => g.id !== id);
    await writeData('galeri.json', filtered);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Gagal menghapus galeri' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const galeri = await readData<GaleriItem[]>('galeri.json');
    const index = galeri.findIndex((g) => g.id === id);
    if (index === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    galeri[index] = { ...galeri[index], ...body };
    await writeData('galeri.json', galeri);
    return NextResponse.json(galeri[index]);
  } catch {
    return NextResponse.json({ error: 'Gagal mengupdate galeri' }, { status: 500 });
  }
}
