import { readData, writeData, type PotensiItem } from '@/lib/data';
import { NextResponse } from 'next/server';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const data = await readData<PotensiItem[]>('potensi.json');
    const index = data.findIndex((p) => p.id === id);
    if (index === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    data[index] = { ...data[index], ...body };
    await writeData('potensi.json', data);
    return NextResponse.json(data[index]);
  } catch {
    return NextResponse.json({ error: 'Gagal mengupdate potensi' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const data = await readData<PotensiItem[]>('potensi.json');
    const filtered = data.filter((p) => p.id !== id);
    await writeData('potensi.json', filtered);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Gagal menghapus potensi' }, { status: 500 });
  }
}
