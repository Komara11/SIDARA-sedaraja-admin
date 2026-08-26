import { NextResponse } from "next/server";
import { readData, writeData } from "@/lib/data";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const data = await readData<any[]>("aparatur.json");
  const index = data.findIndex((item) => item.id === id);
  if (index === -1) return NextResponse.json({ error: "Not found" }, { status: 404 });
  data[index] = { ...data[index], ...body };
  await writeData("aparatur.json", data);
  return NextResponse.json(data[index]);
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await readData<any[]>("aparatur.json");
  const filtered = data.filter((item) => item.id !== id);
  await writeData("aparatur.json", filtered);
  return NextResponse.json({ success: true });
}
