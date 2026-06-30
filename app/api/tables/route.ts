import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/app/lib/db";

export async function GET() {
  const db = await readDb();
  return NextResponse.json(db.tables);
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, status, occupiedBy, reservedFor, reservedName, reservedParty, reservedAt, column, section } = body;
    if (!id) {
      return NextResponse.json({ error: "Missing table id" }, { status: 400 });
    }

    const db = await readDb();
    const idx = db.tables.findIndex((t: any) => t.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: "Table not found" }, { status: 404 });
    }

    const table = db.tables[idx];
    const updatedTable = {
      ...table,
      status: status !== undefined ? status : table.status,
      occupiedBy: occupiedBy !== undefined ? occupiedBy : table.occupiedBy,
      reservedFor: reservedFor !== undefined ? reservedFor : table.reservedFor,
      reservedName: reservedName !== undefined ? reservedName : table.reservedName,
      reservedParty: reservedParty !== undefined ? Number(reservedParty) : table.reservedParty,
      reservedAt: reservedAt !== undefined ? reservedAt : table.reservedAt,
    };

    // Clean up fields based on state
    if (updatedTable.status === "free") {
      updatedTable.occupiedBy = undefined;
      updatedTable.reservedFor = undefined;
      updatedTable.reservedName = undefined;
      updatedTable.reservedParty = undefined;
      updatedTable.reservedAt = undefined;
    }

    db.tables[idx] = updatedTable;
    await writeDb(db);
    return NextResponse.json(updatedTable);
  } catch (error) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}
