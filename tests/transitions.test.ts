import { describe, expect, it } from "vitest";
import { isReopenTransition, nextStatusOptions } from "@/lib/orders";

describe("order status transitions", () => {
  it("follows the happy path and allows cancellation", () => {
    expect(nextStatusOptions("PENDING_PAYMENT")).toEqual(["PAID", "CANCELLED"]);
    expect(nextStatusOptions("PAID")).toEqual(["PRINTING", "CANCELLED"]);
    expect(nextStatusOptions("PRINTING")).toEqual(["READY"]);
    expect(nextStatusOptions("READY")).toEqual(["COLLECTED", "DELIVERED"]);
  });

  it("allows controlled reopens from terminal statuses", () => {
    expect(nextStatusOptions("COLLECTED")).toEqual(["PRINTING"]);
    expect(nextStatusOptions("DELIVERED")).toEqual(["PRINTING"]);
    expect(nextStatusOptions("CANCELLED")).toEqual(["PENDING_PAYMENT", "PAID"]);
    expect(isReopenTransition("COLLECTED", "PRINTING")).toBe(true);
    expect(isReopenTransition("CANCELLED", "PAID")).toBe(true);
    expect(isReopenTransition("PAID", "PRINTING")).toBe(false);
  });
});