import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/app/lib/db";
import type { AppNotification } from "@/app/types";

const messageMap: Record<string, string> = {
  placed: "Order placed",
  confirmed: "Confirmed by kitchen",
  preparing: "Chef is preparing",
  ready: "Ready for service",
  served: "Served at your table",
  "on-the-way": "Driver is on the way",
  delivered: "Delivered. Enjoy!",
  cancelled: "Order cancelled",
};

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = await readDb();
  const order = db.orders.find((o: any) => o.id === id);
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }
  return NextResponse.json(order);
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const db = await readDb();
    const idx = db.orders.findIndex((o: any) => o.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const order = db.orders[idx];
    let updatedStatus = body.status || order.status;
    let timeline = [...order.timeline];
    let statusChanged = false;

    if (body.status && body.status !== order.status) {
      statusChanged = true;
      timeline.push({
        status: body.status,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        message: messageMap[body.status] || `Status updated to ${body.status}`,
      });

      if (["served", "delivered", "cancelled"].includes(body.status) && order.tableId) {
        const tIdx = db.tables.findIndex((t: any) => t.id === order.tableId);
        if (tIdx !== -1) {
          db.tables[tIdx].status = "free";
          db.tables[tIdx].occupiedBy = undefined;
        }
      }
    }

    const updated = {
      ...order,
      ...body,
      status: updatedStatus,
      timeline,
    };

    db.orders[idx] = updated;

    // Create notification for customer on status change
    if (statusChanged && order.userId) {
      if (!db.notifications) db.notifications = [];
      const notif: AppNotification = {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: "order-status",
        message: `Order #${id} — ${messageMap[body.status] || body.status}`,
        orderId: id,
        read: false,
        createdAt: new Date().toISOString(),
      };
      db.notifications.unshift(notif);
      if (db.notifications.length > 200) db.notifications = db.notifications.slice(0, 200);
    }

    await writeDb(db);
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}
