import { readData, writeData, type Pengaduan } from '@/lib/data';
import { NextResponse } from 'next/server';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const pengaduan = await readData<Pengaduan[]>('pengaduan.json');
    const index = pengaduan.findIndex((p) => p.id === id);
    if (index === -1) {
      return NextResponse.json({ error: 'Pengaduan tidak ditemukan' }, { status: 404 });
    }
    pengaduan[index] = { ...pengaduan[index], ...body };
    await writeData('pengaduan.json', pengaduan);
    return NextResponse.json(pengaduan[index]);
  } catch {
    return NextResponse.json({ error: 'Gagal mengupdate pengaduan' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const pengaduan = await readData<Pengaduan[]>('pengaduan.json');
    const filtered = pengaduan.filter((p) => p.id !== id);
    await writeData('pengaduan.json', filtered);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Gagal menghapus pengaduan' }, { status: 500 });
  }
}
