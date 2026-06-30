import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/app/lib/db";

export async function GET() {
  const db = await readDb();
  return NextResponse.json(db.restaurant);
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const db = await readDb();
    db.restaurant = {
      ...db.restaurant,
      ...body,
      hours: {
        ...db.restaurant.hours,
        ...(body.hours || {}),
      },
      social: {
        ...db.restaurant.social,
        ...(body.social || {}),
      },
      offers: body.offers || db.restaurant.offers,
      ringtone: body.ringtone !== undefined ? {
        ...(db.restaurant.ringtone || {}),
        ...body.ringtone,
      } : db.restaurant.ringtone,
    };
    await writeDb(db);
    return NextResponse.json(db.restaurant);
  } catch (error) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}
