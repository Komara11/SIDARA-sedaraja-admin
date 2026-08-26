import { NextResponse } from 'next/server';
import { readData, writeData, InformasiResmiItem } from '@/lib/data';

export async function GET() {
  try {
    const data = await readData<InformasiResmiItem[]>('informasi-resmi.json');
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: 'Gagal mengambil data' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = await readData<InformasiResmiItem[]>('informasi-resmi.json');
    
    const newItem: InformasiResmiItem = {
      ...body,
      id: `info-${Date.now()}`,
      date: new Date().toISOString(),
    };

    data.unshift(newItem);
    await writeData('informasi-resmi.json', data);
    
    return NextResponse.json(newItem);
  } catch (error) {
    return NextResponse.json({ error: 'Gagal menambah data' }, { status: 500 });
  }
}
