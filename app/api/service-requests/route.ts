import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/app/lib/db";

export async function GET() {
  const db = await readDb();
  return NextResponse.json(db.serviceRequests || []);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { tableId, type, message } = body;
    if (!tableId || !type) {
      return NextResponse.json({ error: "Missing required service fields" }, { status: 400 });
    }

    const db = await readDb();
    if (!db.serviceRequests) db.serviceRequests = [];

    const id = `SR-${Math.floor(Math.random() * 9000 + 1000)}`;
    const newReq = {
      id,
      tableId,
      type,
      message: message || "",
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    db.serviceRequests.push(newReq);
    await writeDb(db);
    return NextResponse.json(newReq, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, status } = body;
    if (!id || !status) {
      return NextResponse.json({ error: "Missing id or status" }, { status: 400 });
    }

    const db = await readDb();
    if (!db.serviceRequests) db.serviceRequests = [];

    const idx = db.serviceRequests.findIndex((r: any) => r.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: "Service request not found" }, { status: 404 });
    }

    db.serviceRequests[idx].status = status;
    await writeDb(db);
    return NextResponse.json(db.serviceRequests[idx]);
  } catch (error) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}
