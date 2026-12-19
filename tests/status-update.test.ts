import { describe, expect, it } from "vitest";
import { planStatusUpdate } from "@/lib/orders";

describe("status update planning", () => {
  it("records payment confirmation and reference when paid", () => {
    const plan = planStatusUpdate("PENDING_PAYMENT", "PAID", undefined, "TXN-123");
    expect(plan.ok).toBe(true);
    if (!plan.ok) return;
    expect(plan.status).toBe("PAID");
    expect(plan.paymentRef).toBe("TXN-123");
    expect(plan.paymentConfirmedAt).toBeInstanceOf(Date);
  });

  it("requires a note to reopen a completed order", () => {
    expect(planStatusUpdate("COLLECTED", "PRINTING", "   ")).toEqual({
      ok: false,
      error: "A note is required to reopen a completed order.",
    });
    expect(planStatusUpdate("CANCELLED", "PAID", "Reopening after customer call").ok).toBe(true);
  });

  it("rejects invalid transitions", () => {
    expect(planStatusUpdate("PRINTING", "PAID").ok).toBe(false);
    expect(planStatusUpdate("READY", "PRINTING").ok).toBe(false);
  });

  it("allows updating a payment reference on an already paid order", () => {
    const plan = planStatusUpdate("PAID", "PAID", undefined, "TXN-456");
    expect(plan.ok).toBe(true);
    if (!plan.ok) return;
    expect(plan.paymentRef).toBe("TXN-456");
    expect(plan.paymentConfirmedAt).toBeInstanceOf(Date);
  });
});