import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/app/lib/db";

export async function GET() {
  const db = await readDb();
  return NextResponse.json(db.promoCodes || []);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { code, type, value, minSpend, description } = body;
    if (!code || !type || value === undefined) {
      return NextResponse.json({ error: "Missing required promo fields" }, { status: 400 });
    }

    const db = await readDb();
    if (!db.promoCodes) db.promoCodes = [];

    // Check if code already exists
    const exists = db.promoCodes.some((p: any) => p.code.toUpperCase() === code.toUpperCase());
    if (exists) {
      return NextResponse.json({ error: "Promo code already exists" }, { status: 400 });
    }

    const newPromo = {
      code: code.toUpperCase(),
      type,
      value: Number(value),
      minSpend: minSpend !== undefined ? Number(minSpend) : undefined,
      description: description || "",
    };

    db.promoCodes.push(newPromo);
    await writeDb(db);
    return NextResponse.json(newPromo, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { code, type, value, minSpend, description } = body;
    if (!code) {
      return NextResponse.json({ error: "Missing promo code" }, { status: 400 });
    }

    const db = await readDb();
    if (!db.promoCodes) db.promoCodes = [];

    const idx = db.promoCodes.findIndex((p: any) => p.code.toUpperCase() === code.toUpperCase());
    if (idx === -1) {
      return NextResponse.json({ error: "Promo code not found" }, { status: 404 });
    }

    const promo = db.promoCodes[idx];
    const updatedPromo = {
      ...promo,
      type: type !== undefined ? type : promo.type,
      value: value !== undefined ? Number(value) : promo.value,
      minSpend: minSpend !== undefined ? Number(minSpend) : promo.minSpend,
      description: description !== undefined ? description : promo.description,
    };

    db.promoCodes[idx] = updatedPromo;
    await writeDb(db);
    return NextResponse.json(updatedPromo);
  } catch (error) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  try {
    const url = new URL(req.url);
    const code = url.searchParams.get("code");
    if (!code) {
      return NextResponse.json({ error: "Missing promo code in search params" }, { status: 400 });
    }

    const db = await readDb();
    if (!db.promoCodes) db.promoCodes = [];

    const idx = db.promoCodes.findIndex((p: any) => p.code.toUpperCase() === code.toUpperCase());
    if (idx === -1) {
      return NextResponse.json({ error: "Promo code not found" }, { status: 404 });
    }

    db.promoCodes.splice(idx, 1);
    await writeDb(db);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
