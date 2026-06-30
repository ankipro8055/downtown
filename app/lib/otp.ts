import crypto from "crypto";
import { db as sqliteDb } from "@/app/lib/database";

const OTP_LENGTH = 6;
const OTP_TTL_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;

export function generateOTP(identifier: string, type: "email" | "phone" = "email"): string {
  const otp = Array.from({ length: OTP_LENGTH }, () =>
    crypto.randomInt(0, 10)
  ).join("");
  const now = new Date();
  const expiresAt = new Date(now.getTime() + OTP_TTL_MS).toISOString();

  sqliteDb.createOTP({
    id: `otp-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`,
    identifier: `${type}:${identifier.toLowerCase()}`,
    otp,
    type,
    expiresAt,
    verified: 0,
    createdAt: now.toISOString(),
  });

  return otp;
}

export function verifyOTP(
  identifier: string,
  otp: string,
  type: "email" | "phone" = "email"
): { valid: boolean; reason?: string } {
  const key = `${type}:${identifier.toLowerCase()}`;
  const entry = sqliteDb.getOTP(key, otp);
  if (!entry) return { valid: false, reason: "No OTP requested" };
  sqliteDb.verifyOTP(entry.id);
  return { valid: true };
}
