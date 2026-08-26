import { readData, writeData, type HalamanData } from '@/lib/data';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const halaman = await readData<HalamanData>('halaman.json');
    return NextResponse.json(halaman);
  } catch {
    return NextResponse.json({}, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const halaman = await readData<HalamanData>('halaman.json');
    const updated = { ...halaman, ...body };
    await writeData('halaman.json', updated);
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: 'Gagal menyimpan data halaman' }, { status: 500 });
  }
}
