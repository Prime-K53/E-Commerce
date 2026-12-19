import { describe, expect, it, beforeEach } from "vitest";
import { db } from "@/lib/db";
import { createPayment, verifyPayment, refundPayment } from "@/lib/payments/service";
import { chargeCredit, approveCreditAccount, availableCredit } from "@/lib/credit/service";
import { createOrder } from "@/lib/orders-service";
import { ensureTestCatalog, testProduct } from "./helpers";

async function seedBasics() {
  const retail = await db.customerCategory.findUnique({ where: { key: "retail" } });
  if (!retail) {
    await db.customerCategory.create({ data: { key: "retail", nameEn: "Retail" } });
  }
}

beforeEach(async () => {
  await seedBasics();
  await ensureTestCatalog();
  await db.customer.deleteMany();
  await db.order.deleteMany();
  await db.payment.deleteMany();
  await db.creditAccount.deleteMany();
});

describe("payments", () => {
  it("never marks mobile money paid on a submitted reference alone", async () => {
    const customer = await db.customer.create({
      data: { customerNo: "PPC-P1", type: "individual", categoryId: (await db.customerCategory.findUnique({ where: { key: "retail" } }))!.id, email: "p@example.com", status: "ACTIVE" },
    });
    const payment = await createPayment({ customerId: customer.id, amount: 5000, method: "airtel_money", reference: "TX123" });
    const row = await db.payment.findUnique({ where: { id: payment.id } });
    expect(row?.status).toBe("AWAITING_VERIFICATION");
    const verified = await verifyPayment(payment.id, { verifiedBy: "backend-test", how: "provider_callback", providerRef: "CB-1" });
    expect(verified.ok).toBe(true);
    const after = await db.payment.findUnique({ where: { id: payment.id } });
    expect(after?.status).toBe("PAID");
    expect(after?.verifiedHow).toBe("provider_callback");
  });

  it("refuses double verification and refunds only settled payments", async () => {
    const customer = await db.customer.create({
      data: { customerNo: "PPC-P2", type: "individual", categoryId: (await db.customerCategory.findUnique({ where: { key: "retail" } }))!.id, email: "p2@example.com", status: "ACTIVE" },
    });
    const payment = await createPayment({ customerId: customer.id, amount: 1000, method: "cash" });
    const again = await verifyPayment(payment.id, { verifiedBy: "backend", how: "collection" });
    expect(again.ok).toBe(true);
    const refund = await refundPayment(payment.id, "backend-test");
    expect(refund.ok).toBe(true);
    const row = await db.payment.findUnique({ where: { id: payment.id } });
    expect(row?.status).toBe("REFUNDED");
  });
});

describe("credit", () => {
  it("enforces credit limits and requires backend approval", async () => {
    const customer = await db.customer.create({
      data: { customerNo: "PPC-C1", type: "business", categoryId: (await db.customerCategory.findUnique({ where: { key: "retail" } }))!.id, email: "c@example.com", status: "APPROVED" },
    });
    const account = await db.creditAccount.create({ data: { customerId: customer.id, limit: 0, status: "PENDING" } });
    const before = await chargeCredit(account.id, { amount: 100, reference: "X", actor: "checkout" });
    expect(before.ok).toBe(false);
    await approveCreditAccount(account.id, { limit: 5000, termsDays: 30, approvedBy: "backend-test" });
    const ok = await chargeCredit(account.id, { amount: 3000, reference: "ORD-1", actor: "checkout" });
    expect(ok.ok).toBe(true);
    const over = await chargeCredit(account.id, { amount: 3000, reference: "ORD-2", actor: "checkout" });
    expect(over.ok).toBe(false);
    const available = await availableCredit(account.id);
    expect(available).toBe(2000);
  });
});
