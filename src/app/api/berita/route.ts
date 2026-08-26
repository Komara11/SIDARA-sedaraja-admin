import { readData, writeData, type Berita } from '@/lib/data';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const berita = await readData<Berita[]>('berita.json');
    return NextResponse.json(berita);
  } catch {
    return NextResponse.json([], { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const berita = await readData<Berita[]>('berita.json');

    const slug = body.title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '-')
      .substring(0, 60);

    const newBerita: Berita = {
      id: `berita-${Date.now()}`,
      slug,
      title: body.title,
      category: body.category || 'Umum',
      content: body.content || '',
      snippet: body.content?.substring(0, 150) + '...' || '',
      image: body.image || '',
      author: body.author || 'Admin Desa',
      date: new Date().toISOString().split('T')[0],
      status: body.status || 'draft',
    };

    berita.unshift(newBerita);
    await writeData('berita.json', berita);

    return NextResponse.json(newBerita, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Gagal membuat berita' }, { status: 500 });
  }
}
