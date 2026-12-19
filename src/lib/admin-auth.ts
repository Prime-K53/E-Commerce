import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "prime_admin";
const MAX_AGE = 60 * 60 * 12; // 12 hours

const adminPassword = process.env.ADMIN_PASSWORD;
const sessionSecret = process.env.SESSION_SECRET;

export function isAdminConfigured(): boolean {
  return Boolean(adminPassword && sessionSecret);
}

function sign(payload: string): string {
  if (!sessionSecret) throw new Error("SESSION_SECRET is not configured.");
  return createHmac("sha256", sessionSecret).update(payload).digest("hex");
}

export function verifyAdminPassword(input: string): boolean {
  if (!adminPassword) return false;
  const expected = Buffer.from(adminPassword);
  const given = Buffer.from(input ?? "");
  if (expected.length !== given.length) return false;
  return timingSafeEqual(expected, given);
}

/** Call only from a server action / route handler. */
export async function createAdminSession(): Promise<void> {
  if (!adminPassword || !sessionSecret) {
    throw new Error("Admin authentication is not configured. Set ADMIN_PASSWORD and SESSION_SECRET.");
  }
  const payload = String(Date.now() + MAX_AGE * 1000);
  const store = await cookies();
  store.set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: MAX_AGE,
    path: "/",
  });
}

export async function isAdmin(): Promise<boolean> {
  if (!adminPassword || !sessionSecret) return false;
  const store = await cookies();
  const raw = store.get(COOKIE)?.value;
  if (!raw) return false;
  const [payload, sig] = raw.split(".");
  if (!payload || !sig) return false;
  const expected = sign(payload);
  if (expected.length !== sig.length) return false;
  if (!timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) return false;
  return Number(payload) > Date.now();
}

export async function destroyAdminSession(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE);
}