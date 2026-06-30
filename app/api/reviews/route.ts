import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/app/lib/db";
import type { Review } from "@/app/types";

export async function GET() {
  try {
    const db = await readDb();
    return NextResponse.json(db.reviews || []);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch reviews" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const db = await readDb();
    const body = await req.json();
    const { orderId, rating, comment, userName } = body;

    if (!orderId || !rating) {
      return NextResponse.json({ error: "orderId and rating are required" }, { status: 400 });
    }

    const review: Review = {
      id: `rev-${Date.now()}`,
      userId: "",
      userName: userName || "Anonymous",
      orderId,
      rating: Math.max(1, Math.min(5, rating)),
      comment: comment || "",
      createdAt: new Date().toISOString(),
    };

    db.reviews = db.reviews || [];
    db.reviews.push(review);
    await writeDb(db);

    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    console.error("Create review error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
