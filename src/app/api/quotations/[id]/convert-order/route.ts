import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";
import { getCustomerSession } from "@/lib/auth/session";
import { audit } from "@/lib/audit";
import { makeOrderNo } from "@/lib/orders";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getCustomerSession();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const quotation = await db.quotation.findUnique({
    where: { id },
    include: { items: true },
  });
  if (!quotation || quotation.customerId !== session.user.customerId) {
    return Response.json({ error: "Quotation not found." }, { status: 404 });
  }
  if (quotation.status !== "ACCEPTED") {
    return Response.json({ error: "Only accepted quotations can be converted to an order." }, { status: 400 });
  }
  const existing = await db.order.findFirst({ where: { quotationId: id } });
  if (existing) {
    return Response.json({ error: "This quotation has already been converted." }, { status: 400 });
  }

  const user = session.user ? await db.customerUser.findUnique({ where: { id: session.user.id }, include: { customer: true } }) : null;
  const customer = user?.customer;
  const seq = (await db.order.count()) + 1;
  const orderNo = makeOrderNo(seq);
  const itemData = quotation.items.map(
    (item) =>
      ({
        productId: item.productId ?? null,
        productName: item.productName,
        optionsJson: item.optionsJson ?? null,
        unitPrice: item.unitPrice ?? 0,
        quantity: item.quantity,
        lineTotal: (item.unitPrice ?? 0) * item.quantity,
      }) as Prisma.OrderItemCreateWithoutOrderInput
  );
  const total = itemData.reduce((sum, item) => sum + item.lineTotal, 0);
  await db.$transaction(async (tx) => {
    const order = await tx.order.create({
      data: {
        orderNo,
        status: "PENDING_PAYMENT",
        name: customer ? customer.registeredName ?? customer.firstName ?? session.user?.name ?? "" : session.user?.name ?? "",
        phone: customer?.telephone ?? customer?.phone ?? "",
        email: customer?.email ?? session.user?.email ?? "",
        language: "en",
        customerId: customer?.id ?? null,
        customerBranchId: quotation.branchId,
        quotationId: quotation.id,
        fulfilment: "pickup",
        paymentMethod: "cash_on_collection",
        subtotal: total,
        deliveryFee: 0,
        total,
        items: { create: itemData },
      },
    });
    await tx.orderEvent.create({ data: { orderId: order.id, status: "PENDING_PAYMENT", note: `Order converted from quotation ${quotation.quotationNo}` } });
    await tx.quotation.update({ where: { id }, data: { status: "CONVERTED_TO_ORDER" } });
    return order;
  });
  await audit({ actorType: "CUSTOMER_USER", actorId: session.user.id, action: "quotation.converted", entityType: "Quotation", entityId: id });
  return Response.json({ ok: true, orderNo });
}
