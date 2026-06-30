import nodemailer from "nodemailer";

const SMTP_HOST = process.env.SMTP_HOST || "";
const SMTP_PORT = parseInt(process.env.SMTP_PORT || "587", 10);
const SMTP_USER = process.env.SMTP_USER || "";
const SMTP_PASS = process.env.SMTP_PASS || "";
const FROM_EMAIL = process.env.SMTP_FROM || "noreply@downtownpizza.in";
const FROM_NAME = process.env.SMTP_FROM_NAME || "Downtown Pizza";

let transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter | null {
  if (transporter) return transporter;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    if (process.env.NODE_ENV === "production") {
      console.error("SMTP not configured — email sending disabled");
    }
    return null;
  }
  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_PORT === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  return transporter;
}

export async function sendOTPEmail(
  to: string,
  otp: string
): Promise<{ sent: boolean; error?: string }> {
  const t = getTransporter();
  if (!t) {
    console.log(`[DEV] OTP for ${to}: ${otp}`);
    return { sent: true };
  }
  try {
    await t.sendMail({
      from: `"${FROM_NAME}" <${FROM_EMAIL}>`,
      to,
      subject: "Your OTP — Downtown Pizza",
      text: `Your OTP is: ${otp}\n\nThis OTP expires in 10 minutes.\n\nIf you did not request this, please ignore this email.\n\n— Downtown Pizza Team`,
      html: `<div style="font-family:sans-serif;max-width:480px;margin:0 auto;background:#0a0a0a;border:1px solid rgba(201,169,97,0.2);border-radius:12px;padding:32px">
        <h1 style="color:#c9a961;font-size:20px;margin:0 0 16px">Downtown Pizza</h1>
        <p style="color:#f5efe6;font-size:14px;line-height:1.5">Your one-time password:</p>
        <div style="background:rgba(201,169,97,0.1);border:1px solid rgba(201,169,97,0.3);border-radius:8px;padding:16px;text-align:center;margin:16px 0">
          <span style="font-size:32px;letter-spacing:8px;color:#c9a961;font-weight:700">${otp}</span>
        </div>
        <p style="color:rgba(245,239,230,0.5);font-size:12px">This OTP expires in <strong style="color:#f5efe6">10 minutes</strong>.</p>
        <p style="color:rgba(245,239,230,0.4);font-size:11px;margin-top:20px">If you did not request this, please ignore this email.</p>
        <hr style="border:none;border-top:1px solid rgba(255,255,255,0.08);margin:20px 0">
        <p style="color:rgba(245,239,230,0.3);font-size:10px">— Downtown Pizza Team</p>
      </div>`,
    });
    return { sent: true };
  } catch (err: any) {
    console.error("Failed to send email:", err);
    return { sent: false, error: err.message };
  }
}

export async function sendWelcomeEmail(
  to: string,
  name: string
): Promise<{ sent: boolean; error?: string }> {
  const t = getTransporter();
  if (!t) {
    console.log(`[DEV] Welcome email for ${name} <${to}>`);
    return { sent: true };
  }
  try {
    await t.sendMail({
      from: `"${FROM_NAME}" <${FROM_EMAIL}>`,
      to,
      subject: "Welcome to Downtown Pizza!",
      text: `Hi ${name},\n\nWelcome to Downtown Pizza! You've earned 50 welcome bonus points.\n\nStart ordering at https://downtownpizza.in\n\n— Downtown Pizza Team`,
      html: `<div style="font-family:sans-serif;max-width:480px;margin:0 auto;background:#0a0a0a;border:1px solid rgba(201,169,97,0.2);border-radius:12px;padding:32px">
        <h1 style="color:#c9a961;font-size:20px;margin:0 0 8px">Welcome, ${name}!</h1>
        <p style="color:#f5efe6;font-size:14px;line-height:1.5">You've earned <strong style="color:#c9a961">50 welcome bonus points</strong> to get started.</p>
        <a href="https://downtownpizza.in/menu" style="display:inline-block;background:#c9a961;color:#0a0a0a;text-decoration:none;padding:10px 24px;border-radius:6px;font-size:12px;font-weight:600;margin:16px 0">Browse Menu</a>
        <hr style="border:none;border-top:1px solid rgba(255,255,255,0.08);margin:20px 0">
        <p style="color:rgba(245,239,230,0.3);font-size:10px">— Downtown Pizza Team</p>
      </div>`,
    });
    return { sent: true };
  } catch (err: any) {
    return { sent: false, error: err.message };
  }
}

export async function sendSMS(
  to: string,
  message: string
): Promise<{ sent: boolean; error?: string }> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_PHONE_NUMBER;

  if (!accountSid || !authToken || !from) {
    console.log(`[DEV] SMS to ${to}: ${message}`);
    return { sent: true };
  }

  try {
    const auth = Buffer.from(`${accountSid}:${authToken}`).toString("base64");
    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Basic ${auth}`,
        },
        body: new URLSearchParams({
          To: to,
          From: from,
          Body: message,
        }).toString(),
      }
    );
    if (!response.ok) {
      const err = await response.text();
      return { sent: false, error: `Twilio error: ${err}` };
    }
    return { sent: true };
  } catch (err: any) {
    console.error("Failed to send SMS:", err);
    return { sent: false, error: err.message };
  }
}
