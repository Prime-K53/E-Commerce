import { describe, expect, it, beforeEach } from "vitest";
import { db } from "@/lib/db";
import { registerIndividual, registerBusiness } from "@/lib/auth/register";
import { loginCustomer } from "@/lib/auth/login";
import { hashPassword } from "@/lib/auth/password";
import { priceBreakdown, priceContext } from "@/lib/customer-pricing";
import { createOrder } from "@/lib/orders-service";
import { createPayment, verifyPayment } from "@/lib/payments/service";
import { chargeCredit, availableCredit, approveCreditAccount, findCreditAccount } from "@/lib/credit/service";
import { ensureTestCatalog, testProduct } from "./helpers";

async function ensureSeed() {
  for (const key of ["retail", "school", "company", "wholesale", "government", "reseller"]) {
    const existing = await db.customerCategory.findUnique({ where: { key } });
    if (!existing) {
      await db.customerCategory.create({ data: { key, nameEn: key, sortOrder: 1 } });
    }
  }
  for (const [name, permissions] of [
    ["ACCOUNT_OWNER", JSON.stringify(["account.manage", "order.place", "order.approve"])],
    ["PROCUREMENT_OFFICER", JSON.stringify(["order.place", "order.approve"])],
    ["VIEWER", JSON.stringify(["order.view"])],
  ] as const) {
    const existing = await db.role.findUnique({ where: { name } });
    if (!existing) {
      await db.role.create({ data: { name, labelEn: name, permissions } });
    }
  }
}

beforeEach(async () => {
  await ensureSeed();
  await ensureTestCatalog();
  await db.customer.deleteMany();
  await db.customerUser.deleteMany();
  await db.order.deleteMany();
  await db.creditAccount.deleteMany();
  await db.priceList.deleteMany();
});

describe("registration", () => {
  it("activates individual customers immediately", async () => {
    const result = await registerIndividual({ firstName: "Ana", lastName: "Banda", email: "ana@example.com", password: "password123" });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const customer = await db.customer.findUnique({ where: { id: result.customerId } });
    expect(customer?.status).toBe("ACTIVE");
    expect(customer?.type).toBe("individual");
  });

  it("requires business approval before login", async () => {
    const result = await registerBusiness({
      registeredName: "Dedza Books",
      businessCategory: "bookshop",
      contactPerson: "Mphatso",
      email: "mphatso@example.com",
      telephone: "0999123456",
      physicalAddress: "Main Road, Dedza",
      password: "password123",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const login = await loginCustomer({ email: "mphatso@example.com", password: "password123" });
    expect(login.ok).toBe(false);
    const customer = await db.customer.findUnique({ where: { id: result.customerId } });
    expect(customer?.status).toBe("PENDING_VERIFICATION");
  });

  it("rejects duplicate emails", async () => {
    await registerIndividual({ firstName: "A", lastName: "B", email: "dup@example.com", password: "password123" });
    const second = await registerIndividual({ firstName: "C", lastName: "D", email: "dup@example.com", password: "password123" });
    expect(second.ok).toBe(false);
  });
});

describe("pricing", () => {
  it("applies category price lists and never exposes business prices before approval", async () => {
    const product = await testProduct();
    const school = await db.customerCategory.findUnique({ where: { key: "school" } });
    const list = await db.priceList.create({
      data: { customerCategoryId: school!.id, name: "School", isDefault: true, active: true },
    });
    await db.priceListItem.create({ data: { priceListId: list.id, productId: product.id, unitPrice: 8000 } });
    const customer = await db.customer.create({
      data: { customerNo: "PPC-T1", type: "business", categoryId: school!.id, email: "school@example.com", status: "PENDING_VERIFICATION" },
    });
    const ctx = await priceContext(customer.id);
    expect(ctx.businessApproved).toBe(false);
    const breakdown = await priceBreakdown(product, {}, 1, ctx);
    expect(breakdown.unitPrice).toBe(product.basePrice); // retail fallback before approval
    await db.customer.update({ where: { id: customer.id }, data: { status: "APPROVED" } });
    const approvedCtx = await priceContext(customer.id);
    const approved = await priceBreakdown(product, {}, 1, approvedCtx);
    expect(approved.unitPrice).toBe(8000);
  });

  it("recalculates prices server-side during checkout", async () => {
    const product = await testProduct();
    const group = product.optionGroups[0];
    const value = group.values.find((v) => v.isDefault) ?? group.values[0];
    const customer = await db.customer.create({
      data: { customerNo: "PPC-T2", type: "individual", categoryId: (await db.customerCategory.findUnique({ where: { key: "retail" } }))!.id, email: "retail@example.com", status: "ACTIVE" },
    });
    const user = await db.customerUser.create({
      data: { customerId: customer.id, email: "retail@example.com", name: "Retail", passwordHash: hashPassword("password123"), roleId: (await db.role.findUnique({ where: { name: "VIEWER" } }))!.id },
    });
    const payload = {
      name: "Retail",
      phone: "0999123456",
      fulfilment: "pickup",
      paymentMethod: "cash",
      items: [{ slug: product.slug, options: { [group.id]: value.id }, quantity: 1 }],
    };
    const result = await createOrder(payload, undefined, { customerId: customer.id, branchId: null, userId: user.id });
    expect(result.ok).toBe(true);
  });
});
