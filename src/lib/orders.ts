export const ORDER_STATUSES = [
  "PENDING_PAYMENT",
  "PAID",
  "PRINTING",
  "READY",
  "COLLECTED",
  "DELIVERED",
  "CANCELLED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Labels shown to staff & customers (EN + Chichewa — flag for native review). */
export const STATUS_META: Record<OrderStatus, { en: string; ny: string }> = {
  PENDING_PAYMENT: { en: "Pending payment", ny: "Malipiro akudikirira" },
  PAID: { en: "Paid", ny: "Alipidwa" },
  PRINTING: { en: "Printing", ny: "Tikuprinta" },
  READY: { en: "Ready", ny: "Yokonzeka" },
  COLLECTED: { en: "Collected", ny: "Yatengedwa" },
  DELIVERED: { en: "Delivered", ny: "Yafikitsidwa" },
  CANCELLED: { en: "Cancelled", ny: "Yakansidwa" },
};

/** The happy-path timeline shown to customers (final step depends on fulfilment). */
export const TIMELINE_STATUSES: OrderStatus[] = [
  "PENDING_PAYMENT",
  "PAID",
  "PRINTING",
  "READY",
];

/** Which statuses staff may move an order to, given the current one. */
export function nextStatusOptions(current: OrderStatus): OrderStatus[] {
  switch (current) {
    case "PENDING_PAYMENT":
      return ["PAID", "CANCELLED"];
    case "PAID":
      return ["PRINTING", "CANCELLED"];
    case "PRINTING":
      return ["READY"];
    case "READY":
      return ["COLLECTED", "DELIVERED"];
    case "COLLECTED":
    case "DELIVERED":
      return ["PRINTING"];
    case "CANCELLED":
      return ["PENDING_PAYMENT", "PAID"];
    default:
      return [];
  }
}

export function isReopenTransition(current: OrderStatus, next: OrderStatus): boolean {
  return (
    current !== next &&
    (current === "COLLECTED" || current === "DELIVERED" || current === "CANCELLED")
  );
}

export type StatusUpdatePlan =
  | {
      ok: true;
      status: OrderStatus;
      paymentConfirmedAt?: Date;
      paymentRef?: string;
    }
  | { ok: false; error: string };

export function planStatusUpdate(
  current: OrderStatus,
  next: OrderStatus,
  note?: string | null,
  paymentRef?: string | null
): StatusUpdatePlan {
  const cleanNote = note?.trim();
  const cleanRef = paymentRef?.trim() || null;

  if (current === next) {
    if (next === "PAID" && cleanRef) {
      return { ok: true, status: next, paymentConfirmedAt: new Date(), paymentRef: cleanRef };
    }
    return { ok: true, status: next };
  }

  const allowed = nextStatusOptions(current);
  if (!allowed.includes(next) && next !== "CANCELLED") {
    return { ok: false, error: "That status change is not allowed from this stage." };
  }
  if (isReopenTransition(current, next) && !cleanNote) {
    return { ok: false, error: "A note is required to reopen a completed order." };
  }

  const plan: { status: OrderStatus; paymentConfirmedAt?: Date; paymentRef?: string } = {
    status: next,
  };
  if (next === "PAID") {
    plan.paymentConfirmedAt = new Date();
    if (cleanRef) plan.paymentRef = cleanRef;
  }
  return { ok: true, ...plan };
}

export function isOrderStatus(s: string): s is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(s);
}

/** PP-1 -> PP-0001 */
export function makeOrderNo(seq: number): string {
  return `PP-${String(Math.max(1, seq)).padStart(4, "0")}`;
}
