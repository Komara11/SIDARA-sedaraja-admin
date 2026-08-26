import { readData, writeData, type TransparansiData } from '@/lib/data';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const data = await readData<TransparansiData>('transparansi.json');
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { tahun: 2026, pendapatan: [], belanja: [] },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    await writeData('transparansi.json', body);
    return NextResponse.json(body, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Gagal mengupdate transparansi' }, { status: 500 });
  }
}
