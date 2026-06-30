import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { readDb, writeDb } from "@/app/lib/db";
import { getAuthSecret } from "@/app/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = await getToken({ req, secret: getAuthSecret() });
    if (token?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const { role } = await req.json();

    if (role !== "admin" && role !== "customer") {
      return NextResponse.json(
        { error: "Role must be 'admin' or 'customer'" },
        { status: 400 }
      );
    }

    const db = await readDb();
    const users = db.users || [];
    const idx = users.findIndex((u: any) => u.id === id);

    if (idx === -1) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (users[idx].id === token.id) {
      return NextResponse.json(
        { error: "Cannot change your own role" },
        { status: 400 }
      );
    }

    users[idx].role = role;
    await writeDb(db);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Update user role error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
