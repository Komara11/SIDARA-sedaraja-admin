import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const templatesDir = path.join(process.cwd(), '..', 'publik', 'public', 'templates');

export async function GET() {
  try {
    try {
      await fs.access(templatesDir);
    } catch {
      await fs.mkdir(templatesDir, { recursive: true });
    }
    const files = await fs.readdir(templatesDir);
    const templates = files
      .filter(f => f.endsWith('.docx') && !f.startsWith('.') && !f.startsWith('~$'))
      .map(f => ({
        id: f,
        name: f,
        url: `/templates/${f}`
      }));
    return NextResponse.json(templates);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to read templates" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    if (!file.name.endsWith('.docx')) return NextResponse.json({ error: "Only .docx files are allowed" }, { status: 400 });

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Sanitize
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    
    try {
      await fs.access(templatesDir);
    } catch {
      await fs.mkdir(templatesDir, { recursive: true });
    }

    const filePath = path.join(templatesDir, sanitizedName);
    await fs.writeFile(filePath, buffer);

    return NextResponse.json({ success: true, name: sanitizedName });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to upload file" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const name = searchParams.get('name');
    if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 });

    const filePath = path.join(templatesDir, name);
    await fs.unlink(filePath);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
