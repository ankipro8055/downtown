import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/app/lib/db";

export async function GET() {
  const db = await readDb();
  return NextResponse.json(db.reservations);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { customerName, customerEmail, customerPhone, date, time, party, tableId, occasion, specialRequests } = body;
    if (!customerName || !customerPhone || !date || !time || !party || !tableId) {
      return NextResponse.json({ error: "Missing required reservation fields" }, { status: 400 });
    }

    const db = await readDb();
    const tIdx = db.tables.findIndex((t: any) => t.id === tableId);
    if (tIdx === -1) {
      return NextResponse.json({ error: "Table not found" }, { status: 404 });
    }

    const table = db.tables[tIdx];
    const id = `RES-${Math.floor(Math.random() * 9000 + 1000)}`;

    const newRes = {
      id,
      customerName,
      customerEmail: customerEmail || "",
      customerPhone,
      date,
      time,
      party: Number(party),
      tableId,
      tableNumber: table.number,
      zone: table.zone,
      occasion: occasion || "",
      specialRequests: specialRequests || "",
      status: "confirmed",
      createdAt: new Date().toISOString(),
    };

    // Update table status
    db.tables[tIdx].status = "reserved";
    db.tables[tIdx].reservedFor = time;
    db.tables[tIdx].reservedName = customerName;
    db.tables[tIdx].reservedParty = Number(party);
    db.tables[tIdx].reservedAt = new Date().toISOString();

    db.reservations.push(newRes);
    await writeDb(db);

    return NextResponse.json(newRes, { status: 201 });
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
    const rIdx = db.reservations.findIndex((r: any) => r.id === id);
    if (rIdx === -1) {
      return NextResponse.json({ error: "Reservation not found" }, { status: 404 });
    }

    const res = db.reservations[rIdx];
    db.reservations[rIdx].status = status;

    // If reservation is cancelled or completed, release table
    if (["cancelled", "completed"].includes(status)) {
      const tIdx = db.tables.findIndex((t: any) => t.id === res.tableId);
      if (tIdx !== -1) {
        db.tables[tIdx].status = "free";
        db.tables[tIdx].reservedFor = undefined;
        db.tables[tIdx].reservedName = undefined;
        db.tables[tIdx].reservedParty = undefined;
        db.tables[tIdx].reservedAt = undefined;
      }
    } else if (status === "seated") {
      const tIdx = db.tables.findIndex((t: any) => t.id === res.tableId);
      if (tIdx !== -1) {
        db.tables[tIdx].status = "occupied";
        db.tables[tIdx].occupiedBy = res.customerName;
      }
    }

    await writeDb(db);
    return NextResponse.json(db.reservations[rIdx]);
  } catch (error) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}
