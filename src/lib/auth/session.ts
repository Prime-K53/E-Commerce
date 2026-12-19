import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "@/lib/db";

const COOKIE = "prime_customer";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

const secret = process.env.SESSION_SECRET ?? "";

function sign(payload: string): string {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

export async function createCustomerSession(userId: string): Promise<void> {
  const payload = `${userId}.${Date.now() + MAX_AGE * 1000}`;
  const store = await cookies();
  store.set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: MAX_AGE,
    path: "/",
  });
}
export async function destroyCustomerSession(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE);
}

export type CustomerSession = {
  userId: string;
  user: {
    id: string;
    email: string;
    name: string;
    active: boolean;
    customerId: string;
    branchId: string | null;
    roleId: string;
    roleName: string;
    permissions: string[];
  } | null;
};

export async function getCustomerSession(): Promise<CustomerSession | null> {
  const store = await cookies();
  const raw = store.get(COOKIE)?.value;
  if (!raw) return null;
  const parts = raw.split(".");
  if (parts.length !== 3) return null;
  const [userId, expiryStr, sig] = parts;
  const payload = `${userId}.${expiryStr}`;
  const expected = sign(payload);
  if (expected.length !== sig.length) return null;
  if (!timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) return null;
  const expiry = Number(expiryStr);
  if (!expiry || expiry <= Date.now()) return null;
  const user = await db.customerUser.findUnique({
    where: { id: userId },
    include: { role: true },
  });
  if (!user || !user.active) return null;
  return {
    userId,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      active: user.active,
      customerId: user.customerId,
      branchId: user.branchId,
      roleId: user.roleId,
      roleName: user.role?.name ?? "",
      permissions: safePermissions(user.role?.permissions),
    },
  };
}

export async function requireCustomer(): Promise<NonNullable<CustomerSession["user"]>> {
  const session = await getCustomerSession();
  if (!session?.user) throw new Error("UNAUTHORIZED");
  return session.user;
}

function safePermissions(raw: string | null | undefined): string[] {
  try {
    const parsed = JSON.parse(raw ?? "[]");
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

