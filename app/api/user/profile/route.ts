import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { readDb, writeDb } from "@/app/lib/db";
import { getAuthSecret, validateEmail, validatePhone } from "@/app/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const token = await getToken({ req, secret: getAuthSecret() });
    if (!token) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const db = await readDb();
    const profile = (db.userProfiles || []).find((u: any) => u.id === token.id);

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    return NextResponse.json(profile);
  } catch (error) {
    console.error("Get profile error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const token = await getToken({ req, secret: getAuthSecret() });
    if (!token) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const body = await req.json();
    const db = await readDb();

    const authIdx = (db.users || []).findIndex((u: any) => u.id === token.id);
    const profileIdx = (db.userProfiles || []).findIndex((u: any) => u.id === token.id);

    if (authIdx === -1 || profileIdx === -1) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Update name
    if (body.name !== undefined) {
      const name = body.name.trim();
      if (name.length < 2 || name.length > 100) {
        return NextResponse.json({ error: "Name must be between 2 and 100 characters" }, { status: 400 });
      }
      db.users[authIdx].name = name;
      db.userProfiles[profileIdx].name = name;
    }

    // Update email
    if (body.email !== undefined) {
      const email = body.email.toLowerCase().trim();
      if (!validateEmail(email)) {
        return NextResponse.json({ error: "Invalid email format" }, { status: 400 });
      }
      const existing = db.users.findIndex((u: any) => u.email === email && u.id !== token.id);
      if (existing !== -1) {
        return NextResponse.json({ error: "Email already in use" }, { status: 409 });
      }
      db.users[authIdx].email = email;
      db.userProfiles[profileIdx].email = email;
    }

    // Update phone
    if (body.phone !== undefined) {
      const phone = body.phone.trim();
      if (phone && !validatePhone(phone)) {
        return NextResponse.json({ error: "Invalid phone number format" }, { status: 400 });
      }
      const existing = db.users.findIndex((u: any) => u.phone === phone && u.id !== token.id);
      if (existing !== -1) {
        return NextResponse.json({ error: "Phone number already in use" }, { status: 409 });
      }
      db.users[authIdx].phone = phone;
      db.userProfiles[profileIdx].phone = phone;
    }

    await writeDb(db);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Update profile error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
