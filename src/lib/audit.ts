import { db } from "./db";

export async function logAdminAction(
  action: string,
  details?: string,
  targetType?: string | null,
  targetId?: string | null
): Promise<void> {
  try {
    await db.adminAudit.create({
      data: { action, details: details ?? null, targetType: targetType ?? null, targetId: targetId ?? null },
    });
  } catch (error) {
    console.error("[audit] Failed to write audit entry", error);
  }
}

export async function audit(opts: {
  actorType?: string;
  actorId?: string;
  action: string;
  entityType?: string;
  entityId?: string;
  details?: string;
  ip?: string;
}): Promise<void> {
  try {
    await db.auditLog.create({
      data: {
        actorType: opts.actorType ?? "SYSTEM",
        actorId: opts.actorId ?? null,
        action: opts.action,
        entityType: opts.entityType ?? null,
        entityId: opts.entityId ?? null,
        details: opts.details ?? null,
        ip: opts.ip ?? null,
        createdAt: new Date(),
      },
    });
  } catch {
    // audit must never break business flows
  }
}
