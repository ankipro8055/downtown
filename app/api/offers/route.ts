import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/app/lib/db";
import type { Offer } from "@/app/types";

export async function GET() {
  try {
    const db = await readDb();
    return NextResponse.json(db.offers || []);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch offers" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const db = await readDb();
    const body = await req.json();
    if (!db.offers) db.offers = [];

    const newOffer: Offer = {
      id: `off-${Date.now()}`,
      title: body.title || "",
      description: body.description || "",
      discount: body.discount || "",
      image: body.image || "",
      validFrom: body.validFrom || new Date().toISOString().slice(0, 10),
      validTo: body.validTo || "2026-12-31",
      active: body.active !== false,
      terms: body.terms || "",
      order: db.offers.length + 1,
    };

    db.offers.push(newOffer);
    await writeDb(db);
    return NextResponse.json(newOffer, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create offer" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const db = await readDb();
    const body = await req.json();
    const { id, ...updates } = body;

    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
    if (!db.offers) return NextResponse.json({ error: "No offers found" }, { status: 404 });

    const index = db.offers.findIndex((o: Offer) => o.id === id);
    if (index === -1) return NextResponse.json({ error: "Offer not found" }, { status: 404 });

    db.offers[index] = { ...db.offers[index], ...updates };
    await writeDb(db);
    return NextResponse.json(db.offers[index]);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update offer" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const db = await readDb();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
    if (!db.offers) return NextResponse.json({ error: "No offers found" }, { status: 404 });

    db.offers = db.offers.filter((o: Offer) => o.id !== id);
    await writeDb(db);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete offer" }, { status: 500 });
  }
}
