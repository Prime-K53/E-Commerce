import { describe, it, expect, beforeEach } from "vitest";
import { db } from "@/lib/db";
import { createOrder } from "@/lib/orders-service";
import { ensureTestCatalog, orderPayload, testProduct } from "./helpers";

describe("order emits integration event", () => {
  beforeEach(async () => {
    await db.integrationEvent.deleteMany();
    await db.idempotencyKey.deleteMany();
    await ensureTestCatalog();
  });

  it("queues an order.created event after order creation", async () => {
    const product = await testProduct();
    const qtyId = product.optionGroups[0].values[0].id;
    const result = await createOrder(orderPayload(product, qtyId));
    expect(result.ok).toBe(true);
    const event = await db.integrationEvent.findFirst({ where: { eventType: "order.created" } });
    expect(event).not.toBeNull();
    expect(event!.entityType).toBe("order");
    expect(event!.status).toBe("PENDING");
  });

  it("does not emit duplicate order.created events for idempotent retries", async () => {
    const product = await testProduct();
    const qtyId = product.optionGroups[0].values[0].id;
    const payload = orderPayload(product, qtyId);
    const first = await createOrder(payload, "verify-key-12345");
    expect(first.ok).toBe(true);
    const second = await createOrder(payload, "verify-key-12345");
    expect(second.ok).toBe(true);
    expect(await db.integrationEvent.count({ where: { eventType: "order.created" } })).toBe(1);
  });
});
