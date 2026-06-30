import { NextRequest, NextResponse } from "next/server";
import { readDb } from "@/app/lib/db";
import { checkRateLimit, validateEmail } from "@/app/lib/auth";
import { generateOTP } from "@/app/lib/otp";
import { sendOTPEmail } from "@/app/lib/email";
import type { AuthUser } from "@/app/types";

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    if (!email || !validateEmail(email)) {
      return NextResponse.json({ error: "Valid email is required" }, { status: 400 });
    }

    const trimmedEmail = email.toLowerCase().trim();

    const rateCheck = checkRateLimit(`forgot-pw-${trimmedEmail}`);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: `Too many requests. Try again in ${rateCheck.retryAfter} seconds` },
        { status: 429 }
      );
    }

    const db = await readDb();
    const user = (db.users || []).find(
      (u: AuthUser) => u.email.toLowerCase() === trimmedEmail
    );

    if (!user) {
      // Don't reveal whether email exists
      return NextResponse.json({ success: true });
    }

    const otp = generateOTP(trimmedEmail);
    await sendOTPEmail(trimmedEmail, otp);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: "An unexpected error occurred" }, { status: 500 });
  }
}
