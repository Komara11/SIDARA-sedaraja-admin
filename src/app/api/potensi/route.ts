import { readData, writeData, type PotensiItem } from '@/lib/data';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const data = await readData<PotensiItem[]>('potensi.json');
    return NextResponse.json(data);
  } catch {
    return NextResponse.json([], { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = await readData<PotensiItem[]>('potensi.json');

    const newItem: PotensiItem = {
      id: body.name.toLowerCase().replace(/\s+/g, '-'),
      name: body.name,
      category: body.category || 'Pertanian',
      image: body.image || '',
      metrics: body.metrics || [],
      status: body.status || 'Tersedia',
      description: body.description || '',
    };

    data.push(newItem);
    await writeData('potensi.json', data);
    return NextResponse.json(newItem, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Gagal menambah potensi' }, { status: 500 });
  }
}
