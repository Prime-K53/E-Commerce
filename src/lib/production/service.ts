import { db } from "@/lib/db";
import { getCustomerSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { audit } from "@/lib/audit";

const STAGES = [
  "ORDER_CONFIRMED",
  "ARTWORK_REVIEW",
  "AWAITING_CUSTOMER_APPROVAL",
  "IN_PRODUCTION",
  "QUALITY_INSPECTION",
  "READY_FOR_FULFILMENT",
  "COMPLETED",
] as const;

export async function ensureProductionJob(orderId: string): Promise<void> {
  const existing = await db.productionJob.findUnique({ where: { orderId } });
  if (existing) return;
  await db.productionJob.create({
    data: {
      orderId,
      status: "ORDER_CONFIRMED",
      stages: { create: { stage: "ORDER_CONFIRMED", message: "Order confirmed", customerVisible: true } },
    },
  });
}

export async function advanceStage(
  jobId: string,
  stage: string,
  opts: { message?: string; customerVisible?: boolean; attachmentIds?: string[]; actor: string }
): Promise<{ ok: boolean; error?: string }> {
  if (!STAGES.includes(stage as (typeof STAGES)[number])) {
    return { ok: false, error: "Unknown production stage." };
  }
  const job = await db.productionJob.findUnique({ where: { id: jobId } });
  if (!job) return { ok: false, error: "Production job not found." };
  await db.productionJob.update({ where: { id: jobId }, data: { status: stage as string } });
  await db.productionStage.create({
    data: {
      jobId,
      stage,
      message: opts.message ?? null,
      customerVisible: opts.customerVisible ?? true,
      attachmentIds: opts.attachmentIds?.length ? JSON.stringify(opts.attachmentIds) : null,
      timestamp: new Date(),
    },
  });
  await audit({ actorType: "BACKEND", actorId: opts.actor, action: `production.${stage.toLowerCase()}`, entityType: "ProductionJob", entityId: jobId });
  return { ok: true };
}

export async function customerArtworkApproval(
  orderId: string,
  userId: string,
  note?: string
): Promise<{ ok: boolean; error?: string }> {
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order || order.customerId === null) return { ok: false, error: "Order not found." };
  const session = await getCustomerSession();
  if (!session?.user || session.user.customerId !== order.customerId) {
    return { ok: false, error: "Unauthorized" };
  }
  if (!hasPermission(session.user, "order.approve")) {
    return { ok: false, error: "You do not have permission to approve artwork." };
  }
  const job = await db.productionJob.findUnique({ where: { orderId } });
  if (!job) return { ok: false, error: "Production job not found." };
  const approval = await db.productionApproval.create({
    data: { orderId, approvedBy: userId, note: note ?? null, approvedAt: new Date() },
  });
  await db.productionStage.create({
    data: {
      jobId: job.id,
      stage: "AWAITING_CUSTOMER_APPROVAL",
      message: "Artwork approved by customer",
      customerVisible: true,
      approvalId: approval.id,
    },
  });
  await db.productionJob.update({ where: { id: job.id }, data: { status: "IN_PRODUCTION" } });
  await audit({ actorType: "CUSTOMER_USER", actorId: userId, action: "artwork.approved", entityType: "Order", entityId: orderId });
  return { ok: true };
}
