import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import type { PaymentMethod } from "./providers";

export type PaymentStatus =
  | "PENDING"
  | "AWAITING_VERIFICATION"
  | "PAID"
  | "FAILED"
  | "REVERSED"
  | "REFUNDED";

const VERIFICATION_REQUIRED: PaymentMethod[] = ["airtel_money", "mpamba", "bank_transfer"];

async function nextPaymentNo(): Promise<string> {
  await db.counter.upsert({
    where: { name: "paymentNo" },
    create: { name: "paymentNo", value: 0 },
    update: {},
  });
  const updated = await db.counter.update({
    where: { name: "paymentNo" },
    data: { value: { increment: 1 } },
  });
  return `PPM-${String(updated.value).padStart(5, "0")}`;
}

export type CreatePaymentInput = {
  orderId?: string;
  invoiceId?: string;
  customerId: string;
  branchId?: string | null;
  amount: number;
  method: PaymentMethod;
  reference?: string | null;
};

export async function createPayment(input: CreatePaymentInput): Promise<{ id: string; paymentNo: string; status: PaymentStatus }> {
  const awaiting = VERIFICATION_REQUIRED.includes(input.method) && Boolean(input.reference?.trim());
  const status: PaymentStatus = awaiting ? "AWAITING_VERIFICATION" : "PENDING";
  const paymentNo = await nextPaymentNo();
  const payment = await db.payment.create({
    data: {
      paymentNo,
      orderId: input.orderId ?? null,
      invoiceId: input.invoiceId ?? null,
      customerId: input.customerId,
      branchId: input.branchId ?? null,
      amount: Math.round(input.amount),
      method: input.method,
      status,
      reference: input.reference?.trim() || null,
    },
  });
  await audit({
    actorType: "CUSTOMER_USER",
    action: "payment.created",
    entityType: "Payment",
    entityId: payment.id,
    details: `method=${input.method} status=${status}`,
  });
  return { id: payment.id, paymentNo, status };
}

/** Authorized verification only: provider callback, reconciliation or backend collection confirmation. */
export async function verifyPayment(
  paymentId: string,
  opts: { verifiedBy: string; how: string; providerRef?: string }
): Promise<{ ok: boolean; error?: string }> {
  const payment = await db.payment.findUnique({ where: { id: paymentId } });
  if (!payment) return { ok: false, error: "Payment not found." };
  if (payment.status === "PAID" || payment.status === "REFUNDED" || payment.status === "REVERSED") {
    return { ok: false, error: "Payment is already settled." };
  }
  await db.payment.update({
    where: { id: paymentId },
    data: {
      status: "PAID",
      verifiedAt: new Date(),
      verifiedBy: opts.verifiedBy,
      verifiedHow: opts.how,
      providerRef: opts.providerRef ?? payment.providerRef,
    },
  });
  await audit({
    actorType: "BACKEND",
    actorId: opts.verifiedBy,
    action: "payment.verified",
    entityType: "Payment",
    entityId: paymentId,
    details: `how=${opts.how}`,
  });
  return { ok: true };
}

export async function failPayment(paymentId: string, reason: string): Promise<void> {
  await db.payment.update({ where: { id: paymentId }, data: { status: "FAILED", failedReason: reason } });
}

export async function refundPayment(paymentId: string, by: string): Promise<{ ok: boolean; error?: string }> {
  const payment = await db.payment.findUnique({ where: { id: paymentId } });
  if (!payment || payment.status !== "PAID") return { ok: false, error: "Only settled payments can be refunded." };
  await db.payment.update({ where: { id: paymentId }, data: { status: "REFUNDED", refundedAt: new Date() } });
  await audit({ actorType: "BACKEND", actorId: by, action: "payment.refunded", entityType: "Payment", entityId: paymentId });
  return { ok: true };
}

export async function reversePayment(paymentId: string, by: string): Promise<{ ok: boolean; error?: string }> {
  const payment = await db.payment.findUnique({ where: { id: paymentId } });
  if (!payment) return { ok: false, error: "Payment not found." };
  await db.payment.update({ where: { id: paymentId }, data: { status: "REVERSED", reversedAt: new Date() } });
  await audit({ actorType: "BACKEND", actorId: by, action: "payment.reversed", entityType: "Payment", entityId: paymentId });
  return { ok: true };
}

export async function allocatePayment(
  paymentId: string,
  target: { invoiceId?: string; orderId?: string },
  amount: number,
  by: string
): Promise<{ ok: boolean; error?: string }> {
  const payment = await db.payment.findUnique({ where: { id: paymentId } });
  if (!payment || payment.status !== "PAID") return { ok: false, error: "Only settled payments can be allocated." };
  const already = await db.paymentAllocation.aggregate({
    where: { paymentId },
    _sum: { amount: true },
  });
  const used = already._sum.amount ?? 0;
  if (used + amount > payment.amount) return { ok: false, error: "Allocation exceeds payment amount." };
  await db.paymentAllocation.create({
    data: {
      paymentId,
      invoiceId: target.invoiceId ?? null,
      orderId: target.orderId ?? null,
      amount: Math.round(amount),
      allocatedAt: new Date(),
      allocatedBy: by,
    },
  });
  return { ok: true };
}
