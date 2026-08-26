import { readData, writeData, type LembagaItem } from '@/lib/data';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const data = await readData<LembagaItem[]>('kelembagaan.json');
    return NextResponse.json(data);
  } catch {
    return NextResponse.json([], { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = await readData<LembagaItem[]>('kelembagaan.json');

    const newItem: LembagaItem = {
      id: `lembaga-${Date.now()}`,
      name: body.name,
      desc: body.desc || '',
      icon: body.icon || 'groups',
      color: body.color || 'primary',
      ketua: body.ketua || '',
      anggota: body.anggota || 0,
    };

    data.push(newItem);
    await writeData('kelembagaan.json', data);
    return NextResponse.json(newItem, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Gagal menambah lembaga' }, { status: 500 });
  }
}
