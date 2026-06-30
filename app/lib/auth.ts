import bcrypt from "bcryptjs";
import crypto from "crypto";

const SALT_ROUNDS = 12;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function validatePassword(password: string): { valid: boolean; error?: string } {
  if (!password || password.length < 8) {
    return { valid: false, error: "Password must be at least 8 characters long" };
  }
  if (password.length > 128) {
    return { valid: false, error: "Password must be less than 128 characters" };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, error: "Password must contain at least one uppercase letter" };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, error: "Password must contain at least one lowercase letter" };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, error: "Password must contain at least one number" };
  }
  return { valid: true };
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && email.length <= 254;
}

export function validatePhone(phone: string): boolean {
  return /^\+?[1-9]\d{9,14}$/.test(phone.replace(/\s/g, ""));
}

let _secret: string | null = null;

export function getAuthSecret(): string {
  if (_secret) return _secret;
  if (process.env.NEXTAUTH_SECRET) {
    _secret = process.env.NEXTAUTH_SECRET;
    return _secret;
  }
  const fallback = "dev-secret-do-not-use-in-production";
  if (process.env.NODE_ENV !== "production") {
    console.warn("⚠️  NEXTAUTH_SECRET not set. Using dev fallback. Set it in .env for production.");
    _secret = fallback;
    return fallback;
  }
  _secret = fallback;
  console.error(
    "⚠️  CRITICAL: NEXTAUTH_SECRET environment variable is not set. " +
    "Copy .env.example to .env and set a secure random value. " +
    "Using insecure fallback — DO NOT USE IN PRODUCTION."
  );
  return fallback;
}

/** Simple in-memory rate limiter for auth endpoints */
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_MAX = 10; // max 10 attempts per window

export function checkRateLimit(identifier: string): { allowed: boolean; retryAfter?: number } {
  const now = Date.now();
  const entry = rateLimitMap.get(identifier);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(identifier, { count: 1, resetAt: now + RATE_LIMIT_WINDOW });
    return { allowed: true };
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return { allowed: false, retryAfter: Math.ceil((entry.resetAt - now) / 1000) };
  }

  entry.count++;
  return { allowed: true };
}

/** Generate a unique user ID */
export function generateUserId(): string {
  return `u-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
}
