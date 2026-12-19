import { STATUS_META, type OrderStatus } from "./orders";
import { formatMWK } from "./money";

/**
 * WhatsApp deep-link helpers — no Business API needed.
 * Opening these links shows a chat with a prefilled message.
 */

/** "0999 123 456" or "+265 999 123 456" -> "265999123456" (wa.me format). */
export function normalizeMwPhone(input: string): string | null {
  const digits = (input ?? "").replace(/\D+/g, "");
  if (!digits) return null;
  if (digits.startsWith("265") && digits.length >= 12) return digits;
  if (digits.startsWith("0") && digits.length >= 10) return "265" + digits.slice(1);
  if (digits.length === 9) return "265" + digits;
  return digits;
}

export function waLink(phone: string | null, message: string): string {
  const base = phone ? `https://wa.me/${phone}` : "https://wa.me";
  return `${base}?text=${encodeURIComponent(message)}`;
}

export type OrderForWa = {
  orderNo: string;
  name: string;
  phone: string;
  total: number;
  paymentMethod: string;
  fulfilment: string;
  address?: string | null;
  items: { productName: string; optionsLabel: string; quantity: number }[];
};

/** Message the customer sends to the shop right after placing an order. */
export function adminNewOrderMessage(o: OrderForWa): string {
  const lines = [
    `*NEW ORDER — Prime Printing*`,
    `Order: ${o.orderNo}`,
    `Name: ${o.name}`,
    `Phone: ${o.phone}`,
    o.fulfilment === "delivery"
      ? `Delivery: ${o.address ?? "—"}`
      : `Pickup at shop`,
    `Payment: ${o.paymentMethod}`,
    ``,
    `*Items*`,
    ...o.items.map(
      (i) =>
        `• ${i.productName}${i.optionsLabel ? ` — ${i.optionsLabel}` : ""}${
          i.quantity > 1 ? ` ×${i.quantity}` : ""
        }`
    ),
    ``,
    `*Total: ${formatMWK(o.total)}*`,
  ];
  return lines.join("\n");
}

/** Status update the shop sends to the customer (EN or Chichewa). */
export function customerStatusMessage(
  lang: "en" | "ny",
  orderNo: string,
  status: OrderStatus
): string {
  const label = STATUS_META[status][lang];
  const intro =
    lang === "ny"
      ? `Oda yanu *${orderNo}*: ${label}.`
      : `Your order *${orderNo}*: ${label}.`;
  const outro =
    status === "READY"
      ? lang === "ny"
        ? "Zikomo! — Prime Printing"
        : "Thank you! — Prime Printing"
      : "Prime Printing";
  return `${intro}\n${outro}`;
}
