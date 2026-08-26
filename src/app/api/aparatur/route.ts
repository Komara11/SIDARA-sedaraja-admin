import { NextResponse } from "next/server";
import { readData, writeData } from "@/lib/data";

export async function GET() {
  const data = await readData("aparatur.json");
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const body = await req.json();
  const data = await readData<any[]>("aparatur.json");
  const newItem = { id: Date.now().toString(), ...body };
  data.push(newItem);
  await writeData("aparatur.json", data);
  return NextResponse.json(newItem);
}
