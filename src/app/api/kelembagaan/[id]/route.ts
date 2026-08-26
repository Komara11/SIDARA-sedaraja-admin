import { readData, writeData, type LembagaItem } from '@/lib/data';
import { NextResponse } from 'next/server';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const data = await readData<LembagaItem[]>('kelembagaan.json');
    const index = data.findIndex((l) => l.id === id);
    if (index === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    data[index] = { ...data[index], ...body };
    await writeData('kelembagaan.json', data);
    return NextResponse.json(data[index]);
  } catch {
    return NextResponse.json({ error: 'Gagal mengupdate lembaga' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const data = await readData<LembagaItem[]>('kelembagaan.json');
    const filtered = data.filter((l) => l.id !== id);
    await writeData('kelembagaan.json', filtered);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Gagal menghapus lembaga' }, { status: 500 });
  }
}
