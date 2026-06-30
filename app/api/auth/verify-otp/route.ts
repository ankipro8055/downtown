import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, validateEmail } from "@/app/lib/auth";
import { verifyOTP } from "@/app/lib/otp";

export async function POST(req: NextRequest) {
  try {
    const { email, phone, otp } = await req.json();

    if (!otp) {
      return NextResponse.json({ error: "OTP is required" }, { status: 400 });
    }

    if (email) {
      const trimmedEmail = email.toLowerCase().trim();
      if (!validateEmail(trimmedEmail)) {
        return NextResponse.json({ error: "Invalid email format" }, { status: 400 });
      }
      const rateCheck = checkRateLimit(`verify-otp-email-${trimmedEmail}`);
      if (!rateCheck.allowed) {
        return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
      }
      const result = verifyOTP(trimmedEmail, otp, "email");
      if (!result.valid) {
        return NextResponse.json({ error: result.reason }, { status: 400 });
      }
      return NextResponse.json({ success: true });
    }

    if (phone) {
      const trimmedPhone = phone.trim();
      const rateCheck = checkRateLimit(`verify-otp-phone-${trimmedPhone}`);
      if (!rateCheck.allowed) {
        return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
      }
      const result = verifyOTP(trimmedPhone, otp, "phone");
      if (!result.valid) {
        return NextResponse.json({ error: result.reason }, { status: 400 });
      }
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Email or phone is required" }, { status: 400 });
  } catch (error) {
    console.error("Verify OTP error:", error);
    return NextResponse.json({ error: "An unexpected error occurred" }, { status: 500 });
  }
}
