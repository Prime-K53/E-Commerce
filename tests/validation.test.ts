import { describe, expect, it } from "vitest";
import { createOrderSchema } from "@/lib/validation";

const valid = {
  name: "Test Customer",
  phone: "0999123456",
  email: "test@example.com",
  language: "en",
  fulfilment: "pickup",
  paymentMethod: "cash",
  items: [{ slug: "test-cards", options: { g1: "v1" }, quantity: 1 }],
};

describe("order validation", () => {
  it("accepts a valid order and normalizes the phone", () => {
    const result = createOrderSchema.safeParse(valid);
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.phone).toBe("265999123456");
  });

  it("rejects an unsafe artwork reference", () => {
    const result = createOrderSchema.safeParse({
      ...valid,
      items: [{ ...valid.items[0], artworkPath: "javascript:alert(1)" }],
    });
    expect(result.success).toBe(false);
  });

  it("accepts a null or empty email as no email", () => {
    for (const email of [null, "", undefined] as const) {
      const result = createOrderSchema.safeParse({ ...valid, email });
      expect(result.success).toBe(true);
      if (result.success) expect(result.data.email).toBeNull();
    }
  });

  it("rejects a missing delivery address", () => {
    const result = createOrderSchema.safeParse({ ...valid, fulfilment: "delivery", address: "" });
    expect(result.success).toBe(false);
  });

  it("accepts a safe image data preview", () => {
    const result = createOrderSchema.safeParse({
      ...valid,
      items: [{ ...valid.items[0], designPreview: "data:image/png;base64,iVBORw0KGgo=" }],
    });
    expect(result.success).toBe(true);
  });

  it("rejects an HTML design preview", () => {
    const result = createOrderSchema.safeParse({
      ...valid,
      items: [{ ...valid.items[0], designPreview: "data:text/html,<script>alert(1)</script>" }],
    });
    expect(result.success).toBe(false);
  });
});