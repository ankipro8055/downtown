import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/app/lib/db";
import {
  hashPassword,
  validatePassword,
  validateEmail,
  checkRateLimit,
  generateUserId,
} from "@/app/lib/auth";
import type { AuthUser } from "@/app/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, password, phone } = body;

    // Validate inputs
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email, and password are required" },
        { status: 400 }
      );
    }

    const trimmedEmail = email.toLowerCase().trim();
    const trimmedName = name.trim();
    const trimmedPhone = (phone || "").trim();

    if (!validateEmail(trimmedEmail)) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      return NextResponse.json(
        { error: "Name must be between 2 and 100 characters" },
        { status: 400 }
      );
    }

    const pwCheck = validatePassword(password);
    if (!pwCheck.valid) {
      return NextResponse.json(
        { error: pwCheck.error },
        { status: 400 }
      );
    }

    // Rate limiting by IP-like identifier
    const rateCheck = checkRateLimit(`signup-${trimmedEmail}`);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: `Too many signup attempts. Try again in ${rateCheck.retryAfter} seconds` },
        { status: 429 }
      );
    }

    const db = await readDb();
    if (!db.users) db.users = [];

    // Check for existing user
    const existing = db.users.find(
      (u: AuthUser) => u.email.toLowerCase() === trimmedEmail
    );
    if (existing) {
      // Don't reveal whether email exists — generic error
      return NextResponse.json(
        { error: "Unable to create account. Please try a different email." },
        { status: 409 }
      );
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    const newAuthUser: AuthUser = {
      id: generateUserId(),
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      passwordHash,
      role: "customer",
      createdAt: new Date().toISOString(),
    };

    // Create corresponding user profile
    const userProfile = {
      id: newAuthUser.id,
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      loyaltyTier: "silver" as const,
      loyaltyPoints: 50, // Welcome bonus
      totalSpend: 0,
      visits: 0,
      vipUnlocked: false,
      memberSince: new Date().toISOString().slice(0, 10),
      addresses: [],
      preferences: {
        dietary: [],
        favoriteItems: [],
        allergies: [],
      },
      role: "customer" as const,
    };

    db.users.push(newAuthUser);
    if (!db.userProfiles) db.userProfiles = [];
    db.userProfiles.push(userProfile);
    await writeDb(db);

    return NextResponse.json(
      {
        success: true,
        user: {
          id: newAuthUser.id,
          name: newAuthUser.name,
          email: newAuthUser.email,
          role: newAuthUser.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
