import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, validateEmail, validatePhone } from "@/app/lib/auth";
import { generateOTP } from "@/app/lib/otp";
import { sendOTPEmail, sendSMS } from "@/app/lib/email";

export async function POST(req: NextRequest) {
  try {
    const { email, phone } = await req.json();

    if (email) {
      const trimmedEmail = email.toLowerCase().trim();
      if (!validateEmail(trimmedEmail)) {
        return NextResponse.json({ error: "Invalid email format" }, { status: 400 });
      }
      const rateCheck = checkRateLimit(`send-otp-email-${trimmedEmail}`);
      if (!rateCheck.allowed) {
        return NextResponse.json(
          { error: `Too many requests. Try again in ${rateCheck.retryAfter} seconds` },
          { status: 429 }
        );
      }
      const otp = generateOTP(trimmedEmail, "email");
      await sendOTPEmail(trimmedEmail, otp);
      return NextResponse.json({ success: true });
    }

    if (phone) {
      const trimmedPhone = phone.trim();
      if (!validatePhone(trimmedPhone)) {
        return NextResponse.json({ error: "Invalid phone number format" }, { status: 400 });
      }
      const rateCheck = checkRateLimit(`send-otp-phone-${trimmedPhone}`);
      if (!rateCheck.allowed) {
        return NextResponse.json(
          { error: `Too many requests. Try again in ${rateCheck.retryAfter} seconds` },
          { status: 429 }
        );
      }
      const otp = generateOTP(trimmedPhone, "phone");
      await sendSMS(trimmedPhone, `Your Downtown Pizza OTP is: ${otp}. Valid for 10 minutes.`);
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Email or phone is required" }, { status: 400 });
  } catch (error) {
    console.error("Send OTP error:", error);
    return NextResponse.json({ error: "An unexpected error occurred" }, { status: 500 });
  }
}
