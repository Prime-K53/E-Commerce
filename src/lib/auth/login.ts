import { db } from "@/lib/db";
import { verifyPassword } from "./password";
import { loginSchema, type LoginInput } from "./schemas";
import { createCustomerSession } from "./session";
import { audit } from "@/lib/audit";

export type LoginResult =
  | { ok: true; userId: string; customerId: string; status: string }
  | { ok: false; error: string };

export async function loginCustomer(raw: unknown): Promise<LoginResult> {
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Invalid email or password." };
  }
  const input: LoginInput = parsed.data;
  const user = await db.customerUser.findUnique({
    where: { email: input.email },
    include: { customer: true },
  });
  if (!user || !verifyPassword(input.password, user.passwordHash)) {
    await audit({ actorType: "CUSTOMER_USER", action: "auth.login.failed", entityType: "CustomerUser", details: input.email });
    return { ok: false, error: "Invalid email or password." };
  }
  if (!user.active) return { ok: false, error: "Your account is inactive. Contact support." };
  const customer = user.customer;
  if (customer?.type === "business" && customer.status !== "APPROVED") {
    return { ok: false, error: "Your business account is still under review." };
  }
  await db.customerUser.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await createCustomerSession(user.id);
  await audit({ actorType: "CUSTOMER_USER", actorId: user.id, action: "auth.login.success" });
  return { ok: true, userId: user.id, customerId: user.customerId, status: customer?.status ?? "ACTIVE" };
}
