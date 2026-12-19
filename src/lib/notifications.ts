import type { Order, OrderItem } from "@prisma/client";
import { getSettings } from "./settings";
import { formatMWK } from "./money";
import { STATUS_META, type OrderStatus } from "./orders";
import { sendEmail } from "./mailer";

type OrderWithItems = Order & { items: OrderItem[] };

function optionsLabel(json: string | null): string {
  if (!json) return "";
  try {
    const parsed = JSON.parse(json) as { labelEn: string; labelNy: string }[];
    return parsed.map((o) => o.labelEn).join(" · ");
  } catch {
    return "";
  }
}

function baseUrl(): string {
  return process.env.APP_URL ?? "http://localhost:5282";
}

function adminRecipient(): string | null {
  return process.env.ADMIN_EMAIL?.trim() || null;
}

export async function notifyOrderCreated(order: OrderWithItems): Promise<void> {
  const settings = await getSettings();
  const to =
    settings["notify.adminEmail"]?.trim() ||
    process.env.ADMIN_EMAIL?.trim() ||
    adminRecipient();
  if (!to) {
    console.warn(`[notify] No admin email configured; skipped new-order email for ${order.orderNo}`);
    return;
  }

  const lines = order.items.map(
    (item) =>
      `- ${item.productName} — ${optionsLabel(item.optionsJson) || "default options"} × ${item.quantity} = ${formatMWK(item.lineTotal)}`
  );

  const text = [
    `New order ${order.orderNo}`,
    "",
    `Customer: ${order.name}`,
    `Phone: ${order.phone}`,
    `Email: ${order.email ?? "—"}`,
    `Fulfilment: ${order.fulfilment}`,
    `Address: ${order.address ?? "—"}`,
    `Payment: ${order.paymentMethod ?? "—"}`,
    `Notes: ${order.notes ?? "—"}`,
    "",
    ...lines,
    "",
    `Subtotal: ${formatMWK(order.subtotal)}`,
    `Delivery: ${formatMWK(order.deliveryFee)}`,
    `Total: ${formatMWK(order.total)}`,
    "",
    `Open in admin: ${baseUrl()}/admin/orders/${order.id}`,
  ].join("\n");

  await sendEmail({
    to,
    subject: `New order ${order.orderNo} — ${formatMWK(order.total)}`,
    text,
  });
}

export async function notifyStatusChanged(order: OrderWithItems): Promise<void> {
  if (!order.email) return;
  const settings = await getSettings();
  const adminEmail =
    settings["notify.adminEmail"]?.trim() || process.env.ADMIN_EMAIL?.trim() || null;

  if (order.status === "PAID" || order.status === "CANCELLED") {
    const label = STATUS_META[order.status as OrderStatus]?.en ?? order.status;
    const text = [
      `Hello ${order.name},`,
      "",
      `Your order ${order.orderNo} is now marked as: ${label}.`,
      `Total: ${formatMWK(order.total)}`,
      "",
      `View your order: ${baseUrl()}/order/${order.orderNo}?phone=${encodeURIComponent(order.phone)}`,
      "",
      "Prime Printing",
    ].join("\n");

    await sendEmail({
      to: order.email,
      subject: `Order ${order.orderNo} — ${label}`,
      text,
    });
  }

  if (order.status === "CANCELLED" && adminEmail) {
    await sendEmail({
      to: adminEmail,
      subject: `Order ${order.orderNo} cancelled`,
      text: `Order ${order.orderNo} was cancelled.\n\nCustomer: ${order.name}\nPhone: ${order.phone}\nTotal: ${formatMWK(order.total)}`,
    });
  }
}