import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { db } from "@/lib/db";
import {
  enqueueIntegrationEvent,
  dispatchIntegrationEvents,
  reconcileEntity,
  getIntegrationHealth,
  backoffMs,
} from "@/lib/integration/service";
import { emit, emitOrderCreated } from "@/lib/integration/emit";

const CONFIG = { endpoint: "https://erp.example.com/api/integration/events", token: "test-token" };

function fakeFetch(handler: (req: Request) => Promise<Response>) {
  return vi.fn(handler) as unknown as typeof fetch;
}

// ERP health endpoint used by reconcileEntity must answer 200 for a configured ERP.
function healthyFetch() {
  return fakeFetch(async () => new Response("ok", { status: 200 }));
}

beforeEach(async () => {
  await db.integrationEvent.deleteMany();
  await db.integrationState.deleteMany();
  await db.integrationMapping.deleteMany();
});

afterEach(async () => {
  vi.unstubAllGlobals();
});

describe("ERP integration foundation", () => {
  it("enqueues an event once and suppresses duplicates", async () => {
    const first = await enqueueIntegrationEvent({
      eventType: "order.created",
      entityType: "order",
      entityId: "order-1",
      payload: { orderNo: "PP-0001" },
    });
    const duplicate = await enqueueIntegrationEvent({
      eventType: "order.created",
      entityType: "order",
      entityId: "order-1",
    });
    expect(first).toBe(true);
    expect(duplicate).toBe(false);
    expect(await db.integrationEvent.count()).toBe(1);
  });

  it("does not suppress a re-enqueue after the event failed and is retryable", async () => {
    await enqueueIntegrationEvent({ eventType: "order.status_changed", entityType: "order", entityId: "order-2" });
    await db.integrationEvent.update({ where: { id: (await db.integrationEvent.findFirstOrThrow()).id }, data: { status: "FAILED" } });
    const reEnqueued = await enqueueIntegrationEvent({
      eventType: "order.status_changed",
      entityType: "order",
      entityId: "order-2",
      payload: { status: "DELIVERED" },
    });
    expect(reEnqueued).toBe(true);
  });

  it("dispatches pending events and marks them acknowledged", async () => {
    await enqueueIntegrationEvent({
      eventType: "order.created",
      entityType: "order",
      entityId: "order-3",
      payload: { orderNo: "PP-0003" },
    });

    const fetchImpl = fakeFetch(async () => Response.json({ ok: true }, { status: 202 }));
    const result = await dispatchIntegrationEvents({ ...CONFIG, fetchImpl });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.sent).toBe(1);
      expect(result.skipped).toBe(0);
    }
    const event = await db.integrationEvent.findFirstOrThrow();
    expect(event.status).toBe("ACKNOWLEDGED");
    expect(event.attempts).toBe(1);
    expect(fetchImpl).toHaveBeenCalledTimes(1);

    // idempotency key forwarded (fetch is called with a URL string + init)
    const call = (fetchImpl as unknown as ReturnType<typeof vi.fn>).mock.calls[0];
    const init = call[1] as RequestInit;
    const headers = init.headers as Record<string, string>;
    const key = Object.keys(headers).find((k) => k.toLowerCase() === "idempotency-key");
    expect(key).toBeDefined();
    expect(headers[key!]).toBe(event.id);
  });

  it("retries with backoff on failure and eventually succeeds", async () => {
    await enqueueIntegrationEvent({ eventType: "payment.authorized", entityType: "payment", entityId: "pay-1" });

    const fetchImpl = fakeFetch(async () => Response.json({}, { status: 500 }));
    const first = await dispatchIntegrationEvents({ ...CONFIG, fetchImpl });
    expect(first.ok).toBe(true);

    let event = await db.integrationEvent.findFirstOrThrow();
    expect(event.status).toBe("PENDING");
    expect(event.attempts).toBe(1);
    expect(event.lastError).toContain("500");
    expect(event.nextAttemptAt).not.toBeNull();

    // Backoff is monotonic and bounded.
    expect(backoffMs(1)).toBeGreaterThanOrEqual(2000);
    expect(backoffMs(10)).toBeLessThanOrEqual(5 * 60 * 1000 + 250);

    // Force the next attempt to be due, then succeed.
    await db.integrationEvent.update({ where: { id: event.id }, data: { nextAttemptAt: new Date(0) } });
    const fetchOk = fakeFetch(async () => Response.json({ ok: true }, { status: 200 }));
    const second = await dispatchIntegrationEvents({ ...CONFIG, fetchImpl: fetchOk });
    expect(second.ok).toBe(true);
    if (second.ok) expect(second.sent).toBe(1);

    event = await db.integrationEvent.findFirstOrThrow();
    expect(event.status).toBe("ACKNOWLEDGED");
    expect(event.attempts).toBe(2);
  });

  it("marks an event FAILED after max attempts and does not loop forever", async () => {
    await enqueueIntegrationEvent({ eventType: "delivery.failed", entityType: "delivery", entityId: "del-1" });

    const fetchImpl = fakeFetch(async () => Response.json({}, { status: 503 }));
    // Drive attempts past the limit by clamping nextAttemptAt in the past each time.
    for (let i = 0; i < 12; i += 1) {
      const current = await db.integrationEvent.findFirstOrThrow();
      if (current.status === "FAILED") break;
      await db.integrationEvent.update({ where: { id: current.id }, data: { nextAttemptAt: new Date(0) } });
      await dispatchIntegrationEvents({ ...CONFIG, fetchImpl }, { limit: 1 });
    }

    const event = await db.integrationEvent.findFirstOrThrow();
    expect(event.status).toBe("FAILED");
    expect(event.attempts).toBeGreaterThanOrEqual(8);
  });

  it("reconciles in sync when remote and mapped ids agree", async () => {
    await db.integrationMapping.createMany({
      data: [
        { localType: "order", localId: "o1", remoteType: "sales_order", remoteId: "r1" },
        { localType: "order", localId: "o2", remoteType: "sales_order", remoteId: "r2" },
      ],
    });
    // ERP listing == our recorded remote ids
    const result = await reconcileEntity("order", ["r1", "r2"], { ...CONFIG, fetchImpl: healthyFetch() }, ["r1", "r2"]);
    expect(result.ok).toBe(true);
    expect(result.status).toBe("IN_SYNC");
    expect(await db.integrationState.findFirstOrThrow({ where: { entityType: "order" } })).toBeTruthy();
  });

  it("reports drift when a mapped remote id is missing from the ERP listing", async () => {
    const result = await reconcileEntity("order", ["r1"], { ...CONFIG, fetchImpl: healthyFetch() }, ["r1", "r2"]);
    expect(result.ok).toBe(false);
    expect(result.status).toBe("DRIFT");
    expect(result.missing).toEqual(["r2"]);
    expect(result.extra).toEqual([]);
  });

  it("reports drift when the ERP listing contains ids we do not own", async () => {
    const result = await reconcileEntity("order", ["r1", "r9"], { ...CONFIG, fetchImpl: healthyFetch() }, ["r1", "r2"]);
    expect(result.ok).toBe(false);
    expect(result.status).toBe("DRIFT");
    expect(result.missing).toEqual(["r2"]);
    expect(result.extra).toEqual(["r9"]);
  });

  it("reports NOT_CONFIGURED when ERP credentials are absent", async () => {
    const result = await reconcileEntity("order", ["r1"], { endpoint: "", token: "" }, ["o1"]);
    expect(result.status).toBe("NOT_CONFIGURED");
    expect(result.ok).toBe(false);
  });

  it("emits an order.created event through the emit helper", async () => {
    const enqueued = await emitOrderCreated({ id: "o-9", orderNo: "PP-0009", total: 12345, customerId: null, branchId: null });
    expect(enqueued).toBe(true);
    const event = await db.integrationEvent.findFirstOrThrow();
    expect(event.eventType).toBe("order.created");
    expect(event.entityId).toBe("o-9");
    expect(event.status).toBe("PENDING");
  });

  it("ignores unsupported event types", async () => {
    const result = await emit("order", "o-x", "not.a.real.event" as never);
    expect(result).toBe(false);
    expect(await db.integrationEvent.count()).toBe(0);
  });

  it("reports health with pending and failed counts", async () => {
    await enqueueIntegrationEvent({ eventType: "order.created", entityType: "order", entityId: "a" });
    await enqueueIntegrationEvent({ eventType: "payment.authorized", entityType: "payment", entityId: "b" });
    await db.integrationEvent.update({ where: { id: (await db.integrationEvent.findFirstOrThrow()).id }, data: { status: "FAILED" } });

    const health = await getIntegrationHealth();
    expect(health.configured).toBe(false); // no ERP env in test
    expect(health.pending).toBe(1);
    expect(health.failed).toBe(1);
    expect(health.oldestPendingAgeSeconds).not.toBeNull();
  });
});
