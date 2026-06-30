import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/app/lib/db";
import type { GalleryImage } from "@/app/types";

export async function GET() {
  try {
    const db = await readDb();
    return NextResponse.json(db.gallery || []);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch gallery" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const db = await readDb();
    const body = await req.json();
    if (!db.gallery) db.gallery = [];

    const newImage: GalleryImage = {
      id: `gal-${Date.now()}`,
      url: body.url || "",
      caption: body.caption || "",
      category: body.category || "food",
      featured: body.featured || false,
      order: db.gallery.length + 1,
    };

    db.gallery.push(newImage);
    await writeDb(db);
    return NextResponse.json(newImage, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to add image" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const db = await readDb();
    const body = await req.json();
    const { id, ...updates } = body;

    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
    if (!db.gallery) return NextResponse.json({ error: "No gallery found" }, { status: 404 });

    const index = db.gallery.findIndex((g: GalleryImage) => g.id === id);
    if (index === -1) return NextResponse.json({ error: "Image not found" }, { status: 404 });

    db.gallery[index] = { ...db.gallery[index], ...updates };
    await writeDb(db);
    return NextResponse.json(db.gallery[index]);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update image" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const db = await readDb();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
    if (!db.gallery) return NextResponse.json({ error: "No gallery found" }, { status: 404 });

    db.gallery = db.gallery.filter((g: GalleryImage) => g.id !== id);
    await writeDb(db);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete image" }, { status: 500 });
  }
}
