import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/app/lib/db";
import {
  hashPassword, validatePassword, validateEmail, checkRateLimit,
} from "@/app/lib/auth";
import { verifyOTP } from "@/app/lib/otp";
import type { AuthUser } from "@/app/types";

export async function POST(req: NextRequest) {
  try {
    const { email, phone, otp, password } = await req.json();
    if (!otp || !password) {
      return NextResponse.json({ error: "OTP and new password are required" }, { status: 400 });
    }

    const pwCheck = validatePassword(password);
    if (!pwCheck.valid) {
      return NextResponse.json({ error: pwCheck.error }, { status: 400 });
    }

    const db = await readDb();
    const users: AuthUser[] = db.users || [];

    if (email) {
      if (!validateEmail(email)) {
        return NextResponse.json({ error: "Invalid email format" }, { status: 400 });
      }
      const trimmedEmail = email.toLowerCase().trim();
      const rateCheck = checkRateLimit(`reset-pw-email-${trimmedEmail}`);
      if (!rateCheck.allowed) {
        return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
      }
      const otpResult = verifyOTP(trimmedEmail, otp, "email");
      if (!otpResult.valid) {
        return NextResponse.json({ error: otpResult.reason }, { status: 400 });
      }
      const idx = users.findIndex((u: AuthUser) => u.email.toLowerCase() === trimmedEmail);
      if (idx === -1) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }
      users[idx].passwordHash = await hashPassword(password);
      await writeDb(db);
      return NextResponse.json({ success: true });
    }

    if (phone) {
      const trimmedPhone = phone.trim();
      const rateCheck = checkRateLimit(`reset-pw-phone-${trimmedPhone}`);
      if (!rateCheck.allowed) {
        return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
      }
      const otpResult = verifyOTP(trimmedPhone, otp, "phone");
      if (!otpResult.valid) {
        return NextResponse.json({ error: otpResult.reason }, { status: 400 });
      }
      const idx = users.findIndex((u: AuthUser) => u.phone === trimmedPhone);
      if (idx === -1) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }
      users[idx].passwordHash = await hashPassword(password);
      await writeDb(db);
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Email or phone is required" }, { status: 400 });
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json({ error: "An unexpected error occurred" }, { status: 500 });
  }
}
