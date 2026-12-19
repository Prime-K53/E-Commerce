import { db } from "@/lib/db";
import { audit } from "@/lib/audit";

export async function findCreditAccount(customerId: string, branchId?: string | null) {
  if (branchId) {
    const branch = await db.customerBranch.findUnique({ where: { id: branchId } });
    if (branch?.creditAccountId) {
      return db.creditAccount.findUnique({ where: { id: branch.creditAccountId } });
    }
  }
  return db.creditAccount.findFirst({ where: { customerId, branchId: null } });
}

export async function availableCredit(accountId: string): Promise<number> {
  const account = await db.creditAccount.findUnique({ where: { id: accountId } });
  if (!account) return 0;
  const last = await db.creditTransaction.findFirst({
    where: { creditAccountId: accountId },
    orderBy: { createdAt: "desc" },
  });
  const balance = last?.balanceAfter ?? 0;
  return Math.max(0, account.limit - Math.max(0, balance));
}

export async function chargeCredit(
  accountId: string,
  opts: { amount: number; reference?: string; orderId?: string; actor: string; note?: string }
): Promise<{ ok: boolean; error?: string }> {
  const account = await db.creditAccount.findUnique({ where: { id: accountId } });
  if (!account) return { ok: false, error: "Credit account not found." };
  if (account.status !== "APPROVED") return { ok: false, error: "Credit facility is not approved." };
  const available = await availableCredit(accountId);
  if (opts.amount > available) {
    return { ok: false, error: "Order exceeds available credit." };
  }
  const last = await db.creditTransaction.findFirst({
    where: { creditAccountId: accountId },
    orderBy: { createdAt: "desc" },
  });
  const balanceAfter = (last?.balanceAfter ?? 0) + opts.amount;
  await db.creditTransaction.create({
    data: {
      creditAccountId: accountId,
      type: "CHARGE",
      amount: opts.amount,
      balanceAfter,
      reference: opts.reference ?? null,
      orderId: opts.orderId ?? null,
      actor: opts.actor,
      note: opts.note ?? null,
    },
  });
  await audit({
    actorType: "BACKEND",
    actorId: opts.actor,
    action: "credit.charged",
    entityType: "CreditAccount",
    entityId: accountId,
    details: `amount=${opts.amount} order=${opts.orderId ?? ""}`,
  });
  return { ok: true };
}

export async function creditPayment(
  accountId: string,
  opts: { amount: number; reference?: string; paymentId?: string; actor: string }
): Promise<void> {
  const last = await db.creditTransaction.findFirst({
    where: { creditAccountId: accountId },
    orderBy: { createdAt: "desc" },
  });
  const balanceAfter = Math.max(0, (last?.balanceAfter ?? 0) - opts.amount);
  await db.creditTransaction.create({
    data: {
      creditAccountId: accountId,
      type: "PAYMENT",
      amount: -opts.amount,
      balanceAfter,
      reference: opts.reference ?? null,
      paymentId: opts.paymentId ?? null,
      actor: opts.actor,
    },
  });
}

export async function approveCreditAccount(
  accountId: string,
  opts: { limit: number; termsDays: number; approvedBy: string }
): Promise<{ ok: boolean; error?: string }> {
  const account = await db.creditAccount.findUnique({ where: { id: accountId } });
  if (!account) return { ok: false, error: "Credit account not found." };
  await db.creditAccount.update({
    where: { id: accountId },
    data: { limit: opts.limit, termsDays: opts.termsDays, status: "APPROVED", approvedAt: new Date(), approvedBy: opts.approvedBy },
  });
  await audit({
    actorType: "BACKEND",
    actorId: opts.approvedBy,
    action: "credit.approved",
    entityType: "CreditAccount",
    entityId: accountId,
  });
  return { ok: true };
}

export async function hasOverdueInvoices(customerId: string): Promise<boolean> {
  const overdue = await db.invoice.findFirst({
    where: {
      customerId,
      status: { in: ["ISSUED", "PARTIALLY_PAID"] },
      dueDate: { lt: new Date() },
    },
  });
  return Boolean(overdue);
}
