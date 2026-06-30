import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/app/lib/db";

export async function GET() {
  const db = await readDb();
  return NextResponse.json(db.menu);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body.name || !body.price || !body.category) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    const db = await readDb();
    const newDish = {
      id: body.id || `dish-${Date.now()}`,
      name: body.name,
      description: body.description || "",
      price: Number(body.price),
      category: body.category,
      subcategory: body.subcategory,
      tags: body.tags || [],
      image: body.image || "/dishes/Margherita Pizza.JPG",
      signature: !!body.signature,
      popular: !!body.popular,
    };
    db.menu.push(newDish);
    await writeDb(db);
    return NextResponse.json(newDish, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}
