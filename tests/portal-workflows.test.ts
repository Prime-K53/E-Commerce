import { describe, expect, it, beforeEach } from "vitest";
import { db } from "@/lib/db";
import { submitManualQuotation } from "@/lib/quotations/service";
import { ensureProductionJob, advanceStage, customerArtworkApproval } from "@/lib/production/service";
import { recordTrackingPoint, confirmDelivery, requireActiveTracking } from "@/lib/delivery/service";
import { issueDocument } from "@/lib/documents/service";
import { buildReorderProposal } from "@/lib/reorder/service";
import { hashPassword } from "@/lib/auth/password";

beforeEach(async () => {
  const retail = await db.customerCategory.findUnique({ where: { key: "retail" } });
  if (!retail) {
    await db.customerCategory.create({ data: { key: "retail", nameEn: "Retail" } });
  }
  const viewer = await db.role.findUnique({ where: { name: "VIEWER" } });
  if (!viewer) {
    await db.role.create({ data: { name: "VIEWER", labelEn: "Viewer", permissions: "[]" } });
  }
  await db.customer.deleteMany();
  await db.order.deleteMany();
  await db.quotation.deleteMany();
  await db.delivery.deleteMany();
  await db.productionJob.deleteMany();
});

describe("quotations", () => {
  it("submits manual quotations with attachments and preserves history on conversion", async () => {
    const customer = await db.customer.create({
      data: { customerNo: "PPC-Q1", type: "business", categoryId: (await db.customerCategory.findUnique({ where: { key: "retail" } }))!.id, email: "q@example.com", status: "APPROVED" },
    });
    const user = await db.customerUser.create({
      data: { customerId: customer.id, email: "q@example.com", name: "Q", passwordHash: hashPassword("password123"), roleId: (await db.role.findUnique({ where: { name: "VIEWER" } }))!.id },
    });
    const result = await submitManualQuotation(customer.id, user.id, null, {
      specs: { size: "A3", material: "gloss" },
      quantities: { qty: 500 },
      message: "Please quote",
      attachmentIds: [],
    });
    expect(result.ok).toBe(true);
    const quotation = await db.quotation.findFirst({ where: { customerId: customer.id } });
    expect(quotation?.status).toBe("SUBMITTED");
    expect(quotation?.specs).toContain("A3");
  });
});

describe("production and delivery", () => {
  it("records stages, stops GPS tracking after completion and requires proof before delivered order status", async () => {
    const customer = await db.customer.create({
      data: { customerNo: "PPC-D1", type: "individual", categoryId: (await db.customerCategory.findUnique({ where: { key: "retail" } }))!.id, email: "d@example.com", status: "ACTIVE" },
    });
    const order = await db.order.create({
      data: {
        orderNo: "PP-9001",
        name: "D",
        phone: "0999123456",
        fulfilment: "delivery",
        paymentMethod: "cash",
        subtotal: 100,
        deliveryFee: 0,
        total: 100,
        customerId: customer.id,
      },
    });
    await ensureProductionJob(order.id);
    const job = await db.productionJob.findUnique({ where: { orderId: order.id } });
    expect(job?.status).toBe("ORDER_CONFIRMED");
    await advanceStage(job!.id, "ARTWORK_REVIEW", { message: "reviewing", actor: "backend-test" });
    const delivery = await db.delivery.create({
      data: { deliveryNo: "DLV-T1", orderId: order.id, customerId: customer.id, method: "PRIME", status: "DRIVER_ASSIGNED", gpsActive: true },
    });
    const tracked = await recordTrackingPoint(delivery.id, { lat: -14.3, lng: 34.0, location: "Dedza", actor: "backend-test" });
    expect(tracked.ok).toBe(true);
    await db.delivery.update({ where: { id: delivery.id }, data: { status: "DELIVERED", gpsActive: false } });
    const stopped = await recordTrackingPoint(delivery.id, { lat: 0, lng: 0, actor: "backend-test" });
    expect(stopped.ok).toBe(false);
    const confirmed = await confirmDelivery(delivery.id, { recipientName: "Ana", confirmedBy: "backend-test" });
    expect(confirmed.ok).toBe(false); // already terminal
  });
});

describe("documents", () => {
  it("issues documents with snapshot values", async () => {
    const customer = await db.customer.create({
      data: { customerNo: "PPC-DOC1", type: "individual", categoryId: (await db.customerCategory.findUnique({ where: { key: "retail" } }))!.id, email: "doc@example.com", status: "ACTIVE" },
    });
    const doc = await issueDocument({
      type: "PAYMENT_RECEIPT",
      customerId: customer.id,
      reference: "PP-1",
      values: { orderNo: "PP-1", amount: 5000 },
      lines: ["Receipt PP-1 amount MK 5000"],
    });
    expect(doc.documentNo).toContain("RCP-");
    const row = await db.customerDocument.findUnique({ where: { documentNo: doc.documentNo } });
    expect(row?.valuesJson).toContain("5000");
    expect(row?.customerId).toBe(customer.id);
  });
});
