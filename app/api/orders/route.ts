import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/app/lib/db";
import type { AppNotification } from "@/app/types";

export async function GET() {
  const db = await readDb();
  return NextResponse.json(db.orders);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body.items || body.items.length === 0 || body.total === undefined) {
      return NextResponse.json({ error: "Missing required order fields" }, { status: 400 });
    }

    const db = await readDb();
    const id = `ORD-${Math.floor(Math.random() * 9000 + 1000)}`;
    const placedAt = new Date().toISOString();
    const eta = new Date(Date.now() + (body.type === "dine-in" ? 30 : 45) * 60_000).toISOString();

    const newOrder = {
      ...body,
      id,
      placedAt,
      estimatedTime: eta,
      status: "placed",
      timeline: [
        {
          status: "placed",
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          message: body.type === "dine-in" ? "Order sent to kitchen" : "Order received",
        },
      ],
      driverName: body.type === "delivery" ? "Vikram K." : undefined,
      driverLocation: body.type === "delivery" ? { lat: 25.594, lng: 85.138 } : undefined,
    };

    // If order is dine-in, update table status to occupied
    if (body.type === "dine-in" && body.tableId) {
      const tIdx = db.tables.findIndex((t: any) => t.id === body.tableId);
      if (tIdx !== -1) {
        db.tables[tIdx].status = "occupied";
        db.tables[tIdx].occupiedBy = `Table ${db.tables[tIdx].number}`;
      }
    }

    db.orders.unshift(newOrder);

    // Create notification for admin
    if (!db.notifications) db.notifications = [];
    const notif: AppNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: "new-order",
      message: `New ${body.type} order #${id} — ₹${body.total}`,
      orderId: id,
      read: false,
      createdAt: new Date().toISOString(),
    };
    db.notifications.unshift(notif);
    if (db.notifications.length > 200) db.notifications = db.notifications.slice(0, 200);

    await writeDb(db);
    return NextResponse.json(newOrder, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}
