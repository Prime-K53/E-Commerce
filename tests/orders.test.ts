import { beforeAll, describe, expect, it } from "vitest";
import { createOrder, findOrderForTracking } from "@/lib/orders-service";
import { db } from "@/lib/db";
import { ensureTestCatalog, orderPayload, testProduct } from "./helpers";

beforeAll(async () => {
  await ensureTestCatalog();
});

describe("order creation", () => {
  it("creates orders with sequential numbers and server pricing", async () => {
    const product = await testProduct();
    const quantityValue = product.optionGroups[0].values[0];

    const first = await createOrder(orderPayload(product, quantityValue.id));
    const second = await createOrder(orderPayload(product, quantityValue.id));

    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    if (!first.ok || !second.ok) return;

    expect(first.orderNo).toBe("PP-0001");
    expect(second.orderNo).toBe("PP-0002");
    expect(first.total).toBe(10000);
    expect(second.total).toBe(10000);
  });

  it("deduplicates idempotency keys and rejects payload conflicts", async () => {
    const product = await testProduct();
    const quantityValue = product.optionGroups[0].values[0];
    const payload = orderPayload(product, quantityValue.id);
    const key = "test-idempotency_key_001";

    const first = await createOrder(payload, key);
    const duplicate = await createOrder(payload, key);
    const conflict = await createOrder({ ...payload, name: "Different Person" }, key);
    const after = await createOrder(payload, "test-idempotency_key_002");

    expect(first.ok).toBe(true);
    expect(duplicate.ok).toBe(true);
    expect(conflict.ok).toBe(false);
    expect(after.ok).toBe(true);
    if (!first.ok || !duplicate.ok || !after.ok) return;

    expect(duplicate.orderNo).toBe(first.orderNo);
    expect(after.orderNo).toBe(
      `PP-${String(Number(first.orderNo.split("-")[1]) + 1).padStart(4, "0")}`
    );
  });

  it("rejects missing required options and unknown products", async () => {
    const product = await testProduct();
    const quantityValue = product.optionGroups[0].values[0];

    const missingOptions = await createOrder({
      ...orderPayload(product, quantityValue.id),
      items: [{ slug: product.slug, options: {}, quantity: 1 }],
    });
    const unknownProduct = await createOrder(
      orderPayload(product, quantityValue.id, {
        items: [{ slug: "does-not-exist", options: {}, quantity: 1 }],
      })
    );

    expect(missingOptions.ok).toBe(false);
    expect(unknownProduct.ok).toBe(false);
  });

  it("rejects missing print files", async () => {
    const product = await testProduct();
    const quantityValue = product.optionGroups[0].values[0];
    const result = await createOrder(
      orderPayload(product, quantityValue.id, {
        items: [
          {
            slug: product.slug,
            options: { [product.optionGroups[0].id]: quantityValue.id },
            quantity: 1,
            artworkPath: "/uploads/artwork/00000000-0000-4000-8000-000000000000.pdf",
          },
        ],
      })
    );

    expect(result.ok).toBe(false);
  });

  it("tracks only with the matching phone", async () => {
    const product = await testProduct();
    const quantityValue = product.optionGroups[0].values[0];
    const created = await createOrder(orderPayload(product, quantityValue.id));
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const found = await findOrderForTracking(created.orderNo, "0999123456");
    const mismatch = await findOrderForTracking(created.orderNo, "0999000000");

    expect(found?.orderNo).toBe(created.orderNo);
    expect(mismatch).toBeNull();
  });

  it("applies delivery fees and free-delivery thresholds", async () => {
    const product = await testProduct();
    const standard = product.optionGroups[0].values[0];
    const bulk = product.optionGroups[0].values[1];

    await db.setting.update({ where: { key: "delivery.fee" }, data: { value: "500" } });
    await db.setting.update({ where: { key: "delivery.freeAbove" }, data: { value: "12000" } });

    const paidDelivery = await createOrder(
      orderPayload(product, standard.id, {
        fulfilment: "delivery",
        address: "Kawewa, Dedza",
      })
    );
    const freeDelivery = await createOrder(
      orderPayload(product, bulk.id, {
        fulfilment: "delivery",
        address: "Kawewa, Dedza",
      })
    );

    expect(paidDelivery.ok).toBe(true);
    expect(freeDelivery.ok).toBe(true);
    if (paidDelivery.ok) expect(paidDelivery.total).toBe(10500);
    if (freeDelivery.ok) expect(freeDelivery.total).toBe(15000);

    await db.setting.update({ where: { key: "delivery.fee" }, data: { value: "0" } });
    await db.setting.update({ where: { key: "delivery.freeAbove" }, data: { value: "0" } });
  });
});