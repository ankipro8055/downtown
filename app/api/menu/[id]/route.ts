import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/app/lib/db";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = await readDb();
  const dish = db.menu.find((d: any) => d.id === id);
  if (!dish) {
    return NextResponse.json({ error: "Dish not found" }, { status: 404 });
  }
  return NextResponse.json(dish);
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const db = await readDb();
    const idx = db.menu.findIndex((d: any) => d.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: "Dish not found" }, { status: 404 });
    }
    const updated = {
      ...db.menu[idx],
      ...body,
      // Ensure key properties keep correct types
      price: body.price !== undefined ? Number(body.price) : db.menu[idx].price,
      signature: body.signature !== undefined ? !!body.signature : db.menu[idx].signature,
      popular: body.popular !== undefined ? !!body.popular : db.menu[idx].popular,
    };
    db.menu[idx] = updated;
    await writeDb(db);
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = await readDb();
  const idx = db.menu.findIndex((d: any) => d.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Dish not found" }, { status: 404 });
  }
  db.menu.splice(idx, 1);
  await writeDb(db);
  return NextResponse.json({ success: true });
}
