import { db } from "@/lib/db";
import { randomToken, hashPassword } from "@/lib/auth/password";
import { audit } from "@/lib/audit";

export async function inviteUser(
  inviterId: string,
  customerId: string,
  opts: { email: string; roleId: string; branchId?: string | null }
): Promise<{ ok: true; token: string } | { ok: false; error: string }> {
  const role = await db.role.findUnique({ where: { id: opts.roleId } });
  if (!role) return { ok: false, error: "Invalid role." };
  if (opts.branchId) {
    const branch = await db.customerBranch.findUnique({ where: { id: opts.branchId } });
    if (!branch || branch.customerId !== customerId) return { ok: false, error: "Invalid branch." };
  }
  const existing = await db.customerUser.findUnique({ where: { email: opts.email.toLowerCase() } });
  if (existing) return { ok: false, error: "That email already belongs to a user." };
  const token = randomToken();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 72);
  await db.customerInvitation.create({
    data: {
      customerId,
      branchId: opts.branchId ?? null,
      email: opts.email.toLowerCase(),
      roleId: opts.roleId,
      token,
      expiresAt,
      invitedBy: inviterId,
      status: "PENDING",
    },
  });
  await audit({ actorType: "CUSTOMER_USER", actorId: inviterId, action: "user.invited", entityType: "CustomerInvitation" });
  return { ok: true, token };
}

export async function acceptInvitation(
  token: string,
  opts: { name: string; password: string }
): Promise<{ ok: true; email: string } | { ok: false; error: string }> {
  const invitation = await db.customerInvitation.findFirst({
    where: { token, status: "PENDING", expiresAt: { gt: new Date() } },
  });
  if (!invitation) return { ok: false, error: "That invitation is invalid or has expired." };
  const existing = await db.customerUser.findUnique({ where: { email: invitation.email } });
  if (existing) {
    await db.customerInvitation.update({ where: { id: invitation.id }, data: { status: "EXPIRED" } });
    return { ok: false, error: "That email already belongs to a user." };
  }
  await db.customerUser.create({
    data: {
      customerId: invitation.customerId,
      branchId: invitation.branchId,
      email: invitation.email,
      name: opts.name,
      passwordHash: hashPassword(opts.password),
      roleId: invitation.roleId,
      invitedAt: new Date(),
      invitedBy: invitation.invitedBy,
      verifiedAt: new Date(),
      active: true,
    },
  });
  await db.customerInvitation.update({ where: { id: invitation.id }, data: { status: "ACCEPTED", acceptedAt: new Date() } });
  await audit({ actorType: "CUSTOMER_USER", action: "user.invitation.accepted", entityType: "CustomerInvitation", entityId: invitation.id });
  return { ok: true, email: invitation.email };
}
