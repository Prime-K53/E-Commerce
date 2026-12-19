import { db } from "@/lib/db";
import { serviceTokenMatches, serviceActor } from "@/lib/internal-auth";
import { planStatusUpdate, isOrderStatus, type OrderStatus } from "@/lib/orders";
import { ensureProductionJob } from "@/lib/production/service";
import { logAdminAction } from "@/lib/audit";
import { verifyPayment } from "@/lib/payments/service";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!serviceTokenMatches(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const body = (await request.json().catch(() => null)) as { status?: string; note?: string; paymentRef?: string } | null;
  const status = body?.status;
  const note = body?.note;
  const paymentRef = body?.paymentRef;

  if (!status || !isOrderStatus(status)) {
    return Response.json({ error: "Invalid status." }, { status: 400 });
  }
  const order = await db.order.findUnique({ where: { id } });
  if (!order) return Response.json({ error: "Order not found." }, { status: 404 });

  const plan = planStatusUpdate(order.status as OrderStatus, status as OrderStatus, note?.trim(), paymentRef?.trim() || null);
  if (!plan.ok) {
    return Response.json({ error: plan.error }, { status: 400 });
  }
  if (order.status === status) {
    return Response.json({ ok: true });
  }
  // A delivery note or status update must never alone mark an order Delivered:
  // successful delivery requires authorized delivery confirmation with proof.
  if (status === "DELIVERED") {
    const delivery = await db.delivery.findFirst({ where: { orderId: id } });
    const proof = delivery ? await db.deliveryProof.findUnique({ where: { deliveryId: delivery.id } }) : null;
    if (!delivery || !proof) {
      return Response.json(
        { error: "Confirm successful delivery with proof of delivery before marking the order delivered." },
        { status: 400 }
      );
    }
  }
  const data: { status: string; paymentConfirmedAt?: Date; paymentRef?: string } = { status: plan.status };
  if (plan.paymentConfirmedAt) data.paymentConfirmedAt = plan.paymentConfirmedAt;
  if (plan.paymentRef) data.paymentRef = plan.paymentRef;

  await db.$transaction([
    db.order.update({ where: { id }, data }),
    db.orderEvent.create({ data: { orderId: id, status, note: note?.trim() || `Status updated to ${status}` } }),
  ]);
  await ensureProductionJob(id).catch(() => {});
  await logAdminAction(`order.status.${status}`, note ?? "", "Order", id);

  const updated = await db.order.findUnique({ where: { id } });
  if (updated) {
    void (await import("@/lib/integration/emit")).emitOrderStatusChanged({
      id: updated.id,
      orderNo: updated.orderNo,
      status: updated.status,
    }).catch(() => {});
  }
  return Response.json({ ok: true });
}
