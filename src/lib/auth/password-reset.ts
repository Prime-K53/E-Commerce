import { createHash } from "node:crypto";
import { db } from "@/lib/db";
import { randomToken } from "./password";
import { audit } from "@/lib/audit";

export type ResetResult = { ok: true; token?: string } | { ok: false; error: string };

export async function createPasswordReset(email: string): Promise<ResetResult> {
  const user = await db.customerUser.findUnique({ where: { email: email.trim().toLowerCase() } });
  if (!user) {
    return { ok: true }; // never reveal account existence
  }
  const token = randomToken();
  const hash = createHash("sha256").update(token).digest("hex");
  await db.customerUser.update({
    where: { id: user.id },
    data: { resetTokenHash: hash, resetTokenExpiresAt: new Date(Date.now() + 1000 * 60 * 60) },
  });
  await audit({ actorType: "CUSTOMER_USER", action: "auth.reset.requested", entityType: "CustomerUser", entityId: user.id });
  return { ok: true, token };
}

export async function resetPassword(token: string, newPassword: string): Promise<ResetResult> {
  if (!newPassword || newPassword.length < 8) {
    return { ok: false, error: "Password must be at least 8 characters." };
  }
  const hash = createHash("sha256").update(token).digest("hex");
  const user = await db.customerUser.findFirst({
    where: { resetTokenHash: hash, resetTokenExpiresAt: { gt: new Date() } },
  });
  if (!user) return { ok: false, error: "That reset link is invalid or has expired." };
  const { hashPassword } = await import("./password");
  await db.customerUser.update({
    where: { id: user.id },
    data: { passwordHash: hashPassword(newPassword), resetTokenHash: null, resetTokenExpiresAt: null },
  });
  await audit({ actorType: "CUSTOMER_USER", action: "auth.reset.completed", entityType: "CustomerUser", entityId: user.id });
  return { ok: true };
}
