import { readData, writeData, type DemografiData } from '@/lib/data';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const data = await readData<DemografiData>('demografi.json');
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { total: 0, lakiLaki: 0, perempuan: 0, kk: 0, usia: [], pendidikan: [], pekerjaan: [] },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    await writeData('demografi.json', body);
    return NextResponse.json(body, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Gagal mengupdate demografi' }, { status: 500 });
  }
}
