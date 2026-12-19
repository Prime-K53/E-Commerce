// ERP integration foundation.
//
// Prime ERP becomes the single source of truth for business records. This
// module provides:
//   - idempotent event enqueueing (stable per (entityType, entityId, event))
//   - dispatch with retry + exponential backoff and duplicate suppression
//   - reconciliation comparing local counts to the ERP-reported count
//   - integration health derived from recorded events
//
// Until an ERP URL/credential is configured the app runs fully independently:
// events are recorded locally and never silently dropped.

import { db } from "@/lib/db";

export type IntegrationStatus = "PENDING" | "SENT" | "ACKNOWLEDGED" | "FAILED" | "CANCELLED";

export type IntegrationEventType =
  | "order.created"
  | "order.status_changed"
  | "payment.authorized"
  | "payment.reversed"
  | "quotation.quoted"
  | "quotation.accepted"
  | "quotation.declined"
  | "quotation.converted"
  | "credit.approved"
  | "delivery.dispatched"
  | "delivery.delivered"
  | "delivery.failed";

export type IntegrationEventInput = {
  eventType: IntegrationEventType;
  entityType: string;
  entityId: string;
  payload?: Record<string, unknown>;
};

const MAX_ATTEMPTS = 8;
const BASE_DELAY_MS = 2_000;
const MAX_DELAY_MS = 5 * 60 * 1000;

export function backoffMs(attempt: number): number {
  const exponential = Math.min(MAX_DELAY_MS, BASE_DELAY_MS * 2 ** Math.max(0, attempt - 1));
  const jitter = Math.floor(Math.random() * 250);
  return exponential + jitter;
}

/**
 * Enqueue an integration event, idempotently.
 *
 * A duplicate (same event type + entity) is ignored so retried business actions
 * cannot produce duplicate ERP records. Returns true when a new event was enqueued.
 */
export async function enqueueIntegrationEvent(input: IntegrationEventInput): Promise<boolean> {
  const existing = await db.integrationEvent.findFirst({
    where: {
      eventType: input.eventType,
      entityType: input.entityType,
      entityId: input.entityId,
      // Suppress duplicates while an event is live or successfully delivered.
      // FAILED is terminal-but-replayable: a re-enqueue (e.g. a newer status
      // transition) is allowed, and the dispatcher retries live PENDING ones.
      status: { in: ["PENDING", "SENT", "ACKNOWLEDGED"] },
    },
  });
  if (existing) return false;

  try {
    await db.integrationEvent.create({
      data: {
        eventType: input.eventType,
        entityType: input.entityType,
        entityId: input.entityId,
        payload: input.payload ? JSON.stringify(input.payload) : null,
        status: "PENDING",
      },
    });
    return true;
  } catch {
    // Unique-constraint race on duplicate enqueue: treat as duplicate.
    return false;
  }
}

export type DispatchResult =
  | { ok: true; sent: number; skipped: number }
  | { ok: false; error: string };

/**
 * Dispatch due integration events to the ERP endpoint.
 *
 * Honors idempotency: the ERP must accept the event id as the idempotency key.
 * Attempts increment on failure with backoff; events that exceed MAX_ATTEMPTS
 * are marked FAILED and surface in health/reconciliation rather than blocking
 * the customer-facing storefront.
 */
export async function dispatchIntegrationEvents(
  config: { endpoint: string; token: string; fetchImpl?: typeof fetch; now?: Date },
  opts: { limit?: number } = {}
): Promise<DispatchResult> {
  const { endpoint, token, fetchImpl = fetch, now = new Date() } = config;
  if (!endpoint || !token) return { ok: false, error: "ERP integration not configured." };

  const limit = opts.limit ?? 25;
  const due = await db.integrationEvent.findMany({
    where: {
      status: { in: ["PENDING", "FAILED"] },
      attempts: { lt: MAX_ATTEMPTS },
      OR: [{ nextAttemptAt: null }, { nextAttemptAt: { lte: now } }],
    },
    orderBy: { createdAt: "asc" },
    take: limit,
  });

  let sent = 0;
  let skipped = 0;

  for (const event of due) {
    const isTerminal = event.status === "SENT" || event.status === "ACKNOWLEDGED" || event.status === "CANCELLED";
    if (isTerminal) {
      skipped += 1;
      continue;
    }

    const body = JSON.stringify({
      idempotencyKey: event.id,
      eventType: event.eventType,
      entityType: event.entityType,
      entityId: event.entityId,
      occurredAt: event.createdAt.toISOString(),
      payload: safeParse(event.payload),
    });

    let ok = false;
    let status = 0;
    try {
      const response = await fetchImpl(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "Idempotency-Key": event.id,
        },
        body,
        signal: AbortSignal.timeout(15_000),
      });
      status = response.status;
      ok = response.ok || response.status === 202 || response.status === 200;
    } catch {
      ok = false;
    }

    const attempts = event.attempts + 1;

    if (ok) {
      await db.integrationEvent.update({
        where: { id: event.id },
        data: { status: "ACKNOWLEDGED", attempts, lastError: null, nextAttemptAt: null },
      });
      sent += 1;
      continue;
    }

    const terminal = attempts >= MAX_ATTEMPTS;
    await db.integrationEvent.update({
      where: { id: event.id },
      data: {
        attempts,
        status: terminal ? "FAILED" : "PENDING",
        lastError: `ERP responded ${status || "network error"}`,
        nextAttemptAt: terminal ? null : new Date(now.getTime() + backoffMs(attempts)),
      },
    });
  }

  return { ok: true, sent, skipped };
}

function safeParse(raw: string | null): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export type ReconciliationResult = {
  ok: boolean;
  entityType: string;
  localCount: number;
  remoteCount: number;
  missing: string[];
  extra: string[];
  status: "IN_SYNC" | "DRIFT" | "NOT_CONFIGURED";
};

/**
 * Reconcile a local entity against the ERP-reported remote ids.
 *
 * `mappedRemoteIds` are the remote ids currently recorded in IntegrationMapping
 * for this entity (the ERP-side ids we own). `remoteIds` is the fresh listing
 * from the ERP. The two must agree for the entity to be in sync.
 */
export async function reconcileEntity(
  entityType: string,
  remoteIds: string[],
  config: { endpoint: string; token: string; fetchImpl?: typeof fetch },
  mappedRemoteIds: string[]
): Promise<ReconciliationResult> {
  const { endpoint, token, fetchImpl = fetch } = config;
  if (!endpoint || !token) {
    return { ok: false, entityType, localCount: mappedRemoteIds.length, remoteCount: remoteIds.length, missing: [], extra: [], status: "NOT_CONFIGURED" };
  }

  // Confirm the ERP endpoint is reachable before trusting its listing.
  try {
    await fetchImpl(`${endpoint.replace(/\/+$/, "")}/health`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(8_000),
    });
  } catch {
    return { ok: false, entityType, localCount: mappedRemoteIds.length, remoteCount: remoteIds.length, missing: [], extra: [], status: "NOT_CONFIGURED" };
  }

  const mappedSet = new Set(mappedRemoteIds);
  const remoteSet = new Set(remoteIds);
  const missing = mappedRemoteIds.filter((id) => !remoteSet.has(id));
  const extra = remoteIds.filter((id) => !mappedSet.has(id));

  await db.integrationState.upsert({
    where: { entityType },
    create: {
      entityType,
      lastSyncAt: new Date(),
      remoteCount: remoteIds.length,
      localCount: mappedRemoteIds.length,
      status: missing.length === 0 && extra.length === 0 ? "OK" : "FAILED",
    },
    update: {
      lastSyncAt: new Date(),
      remoteCount: remoteIds.length,
      localCount: mappedRemoteIds.length,
      status: missing.length === 0 && extra.length === 0 ? "OK" : "FAILED",
    },
  });

  return {
    ok: missing.length === 0 && extra.length === 0,
    entityType,
    localCount: mappedRemoteIds.length,
    remoteCount: remoteIds.length,
    missing,
    extra,
    status: missing.length === 0 && extra.length === 0 ? "IN_SYNC" : "DRIFT",
  };
}

export type IntegrationHealth = {
  configured: boolean;
  pending: number;
  failed: number;
  acknowledged: number;
  oldestPendingAgeSeconds: number | null;
  states: { entityType: string; status: string; lastSyncAt: string | null }[];
};

export async function getIntegrationHealth(now = new Date()): Promise<IntegrationHealth> {
  const configured = Boolean(process.env.ERP_API_URL && process.env.ERP_API_TOKEN);
  const [pending, failed, acknowledged, oldest, states] = await Promise.all([
    db.integrationEvent.count({ where: { status: "PENDING" } }),
    db.integrationEvent.count({ where: { status: "FAILED" } }),
    db.integrationEvent.count({ where: { status: "ACKNOWLEDGED" } }),
    db.integrationEvent.findFirst({ where: { status: "PENDING" }, orderBy: { createdAt: "asc" } }),
    db.integrationState.findMany({ orderBy: { entityType: "asc" } }),
  ]);

  return {
    configured,
    pending,
    failed,
    acknowledged,
    oldestPendingAgeSeconds: oldest ? Math.max(0, Math.floor((now.getTime() - oldest.createdAt.getTime()) / 1000)) : null,
    states: states.map((s) => ({
      entityType: s.entityType,
      status: s.status,
      lastSyncAt: s.lastSyncAt ? s.lastSyncAt.toISOString() : null,
    })),
  };
}

export async function recordMapping(localType: string, localId: string, remoteType: string, remoteId: string): Promise<void> {
  await db.integrationMapping.upsert({
    where: { localType_localId: { localType, localId } },
    create: { localType, localId, remoteType, remoteId },
    update: { remoteType, remoteId },
  });
}

export async function getMapping(localType: string, localId: string): Promise<{ remoteType: string; remoteId: string } | null> {
  const row = await db.integrationMapping.findUnique({
    where: { localType_localId: { localType, localId } },
  });
  return row ? { remoteType: row.remoteType, remoteId: row.remoteId } : null;
}
