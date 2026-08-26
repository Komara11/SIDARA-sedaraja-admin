import { readData, writeData, type AgendaItem } from '@/lib/data';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const agenda = await readData<AgendaItem[]>('agenda.json');
    return NextResponse.json(agenda);
  } catch {
    return NextResponse.json([], { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const agenda = await readData<AgendaItem[]>('agenda.json');

    const newItem: AgendaItem = {
      id: `agenda-${Date.now()}`,
      title: body.title,
      date: body.date,
      month: body.month,
      year: body.year,
      time: body.time,
      location: body.location,
      type: body.type || 'Umum',
      status: body.status || 'Dijadwalkan',
      description: body.description || '',
    };

    agenda.unshift(newItem);
    await writeData('agenda.json', agenda);
    return NextResponse.json(newItem, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Gagal membuat agenda' }, { status: 500 });
  }
}
