import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

export async function GET() {
  const dbPath = path.join(process.cwd(), '..', 'data', 'surat.json');
  try {
    const data = await fs.readFile(dbPath, 'utf8');
    const arsip = JSON.parse(data);
    return NextResponse.json(arsip);
  } catch {
    return NextResponse.json([]); // return empty array if file does not exist
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  
  if (!id) {
    return NextResponse.json({ error: "Missing ID" }, { status: 400 });
  }

  const dbPath = path.join(process.cwd(), '..', 'data', 'surat.json');
  try {
    const data = await fs.readFile(dbPath, 'utf8');
    let arsip = JSON.parse(data);
    
    const entryIndex = arsip.findIndex((a: any) => a.id === id);
    if (entryIndex !== -1) {
      const entry = arsip[entryIndex];
      // Try to delete the physical file
      if (entry.filename) {
        const filePath = path.join(process.cwd(), '..', 'data', 'arsip', entry.filename);
        try {
          await fs.unlink(filePath);
        } catch (fileErr) {
          console.error("Failed to delete physical archive file:", fileErr);
        }
      }

      arsip.splice(entryIndex, 1);
      await fs.writeFile(dbPath, JSON.stringify(arsip, null, 2));
      return NextResponse.json({ success: true });
    }
    
    return NextResponse.json({ error: "Archive not found" }, { status: 404 });
  } catch (error) {
    console.error("Delete archive error:", error);
    return NextResponse.json({ error: "Failed to delete archive" }, { status: 500 });
  }
}
