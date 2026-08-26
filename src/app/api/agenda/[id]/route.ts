import { readData, writeData, type AgendaItem } from '@/lib/data';
import { NextResponse } from 'next/server';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const agenda = await readData<AgendaItem[]>('agenda.json');
    const index = agenda.findIndex((a) => a.id === id);
    if (index === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    agenda[index] = { ...agenda[index], ...body };
    await writeData('agenda.json', agenda);
    return NextResponse.json(agenda[index]);
  } catch {
    return NextResponse.json({ error: 'Gagal mengupdate agenda' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const agenda = await readData<AgendaItem[]>('agenda.json');
    const filtered = agenda.filter((a) => a.id !== id);
    await writeData('agenda.json', filtered);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Gagal menghapus agenda' }, { status: 500 });
  }
}
