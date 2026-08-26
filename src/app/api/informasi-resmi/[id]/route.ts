import { NextResponse } from 'next/server';
import { readData, writeData, InformasiResmiItem } from '@/lib/data';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params;
    const body = await request.json();
    const data = await readData<InformasiResmiItem[]>('informasi-resmi.json');
    
    const index = data.findIndex(item => item.id === resolvedParams.id);
    
    if (index === -1) {
      return NextResponse.json({ error: 'Data tidak ditemukan' }, { status: 404 });
    }

    data[index] = { ...data[index], ...body };
    await writeData('informasi-resmi.json', data);
    
    return NextResponse.json(data[index]);
  } catch (error) {
    return NextResponse.json({ error: 'Gagal mengubah data' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params;
    const data = await readData<InformasiResmiItem[]>('informasi-resmi.json');
    
    const filteredData = data.filter(item => item.id !== resolvedParams.id);
    
    if (data.length === filteredData.length) {
      return NextResponse.json({ error: 'Data tidak ditemukan' }, { status: 404 });
    }

    await writeData('informasi-resmi.json', filteredData);
    
    return NextResponse.json({ message: 'Data berhasil dihapus' });
  } catch (error) {
    return NextResponse.json({ error: 'Gagal menghapus data' }, { status: 500 });
  }
}
