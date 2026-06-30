import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/app/lib/db";
import type { AppNotification } from "@/app/types";

export async function GET(req: NextRequest) {
  try {
    const db = await readDb();
    const { searchParams } = new URL(req.url);
    const unreadOnly = searchParams.get("unread") === "true";
    const type = searchParams.get("type");
    let notifs: AppNotification[] = db.notifications || [];
    if (unreadOnly) notifs = notifs.filter((n) => !n.read);
    if (type) notifs = notifs.filter((n) => n.type === type);
    notifs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return NextResponse.json(notifs);
  } catch {
    return NextResponse.json({ error: "Failed to fetch notifications" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const db = await readDb();
    const body = await req.json();
    const { id, read } = body;
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
    if (!db.notifications) db.notifications = [];
    const idx = db.notifications.findIndex((n: AppNotification) => n.id === id);
    if (idx === -1) return NextResponse.json({ error: "Notification not found" }, { status: 404 });
    if (typeof read === "boolean") db.notifications[idx].read = read;
    await writeDb(db);
    return NextResponse.json(db.notifications[idx]);
  } catch {
    return NextResponse.json({ error: "Failed to update notification" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const db = await readDb();
    const body = await req.json();
    if (!db.notifications) db.notifications = [];
    const notif: AppNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: body.type || "new-order",
      message: body.message || "",
      orderId: body.orderId,
      read: false,
      createdAt: new Date().toISOString(),
    };
    db.notifications.unshift(notif);
    if (db.notifications.length > 200) db.notifications = db.notifications.slice(0, 200);
    await writeDb(db);
    return NextResponse.json(notif, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create notification" }, { status: 500 });
  }
}
