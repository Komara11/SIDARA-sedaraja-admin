import { readData, writeData, type GaleriItem } from '@/lib/data';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const galeri = await readData<GaleriItem[]>('galeri.json');
    return NextResponse.json(galeri);
  } catch {
    return NextResponse.json([], { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const galeri = await readData<GaleriItem[]>('galeri.json');

    const newItem: GaleriItem = {
      id: `galeri-${Date.now()}`,
      title: body.title,
      category: body.category || 'Umum',
      date: new Date().toISOString().split('T')[0],
      image: body.image || '',
    };

    galeri.unshift(newItem);
    await writeData('galeri.json', galeri);
    return NextResponse.json(newItem, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Gagal menambah galeri' }, { status: 500 });
  }
}
