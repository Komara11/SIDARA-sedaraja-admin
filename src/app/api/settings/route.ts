import { readData, writeData, type Settings } from '@/lib/data';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const settings = await readData<Settings>('settings.json');
    return NextResponse.json(settings);
  } catch {
    return NextResponse.json({}, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const settings = await readData<Settings>('settings.json');
    const updated = { ...settings, ...body };
    await writeData('settings.json', updated);
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: 'Gagal menyimpan pengaturan' }, { status: 500 });
  }
}
