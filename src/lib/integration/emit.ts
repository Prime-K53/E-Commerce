// Emits integration events for business state changes.
//
// Events are recorded locally and dispatched to ERP asynchronously by the
// internal dispatch worker. If ERP is not configured, events still queue and
// surface in health/reconciliation — the storefront never blocks on them.
// Enqueue is idempotent per (eventType, entity), so retried transitions cannot
// create duplicate ERP records.

import { enqueueIntegrationEvent, type IntegrationEventType } from "./service";
import { db } from "@/lib/db";

export type EventEntity = "order" | "payment" | "quotation" | "creditAccount" | "delivery";

const SUPPORTED: ReadonlySet<string> = new Set<IntegrationEventType>([
  "order.created",
  "order.status_changed",
  "payment.authorized",
  "payment.reversed",
  "quotation.quoted",
  "quotation.accepted",
  "quotation.declined",
  "quotation.converted",
  "credit.approved",
  "delivery.dispatched",
  "delivery.delivered",
  "delivery.failed",
]);

export async function emit(
  entityType: EventEntity,
  entityId: string,
  eventType: IntegrationEventType,
  payload?: Record<string, unknown>
): Promise<boolean> {
  if (!SUPPORTED.has(eventType)) return false;
  return enqueueIntegrationEvent({ entityType, entityId, eventType, payload });
}

export async function emitOrderCreated(order: { id: string; orderNo: string; total: number; customerId: string | null; branchId: string | null }) {
  return emit("order", order.id, "order.created", {
    orderNo: order.orderNo,
    total: order.total,
    customerId: order.customerId,
    branchId: order.branchId,
  });
}

export async function emitOrderStatusChanged(order: { id: string; orderNo: string; status: string }) {
  return emit("order", order.id, "order.status_changed", {
    orderNo: order.orderNo,
    status: order.status,
  });
}

export async function emitPaymentAuthorized(payment: { id: string; orderId: string | null; amount: number; method: string }) {
  return emit("payment", payment.id, "payment.authorized", {
    orderId: payment.orderId,
    amount: payment.amount,
    method: payment.method,
  });
}

export async function emitPaymentReversed(payment: { id: string; orderId: string | null; amount: number; method: string }) {
  return emit("payment", payment.id, "payment.reversed", {
    orderId: payment.orderId,
    amount: payment.amount,
    method: payment.method,
  });
}

export async function emitQuotationUpdated(quotation: { id: string; quotationNo: string; status: string; total: number | null }) {
  const map: Record<string, IntegrationEventType> = {
    QUOTED: "quotation.quoted",
    ACCEPTED: "quotation.accepted",
    DECLINED: "quotation.declined",
    CONVERTED_TO_ORDER: "quotation.converted",
  };
  const eventType = map[quotation.status];
  if (!eventType) return false;
  return emit("quotation", quotation.id, eventType, {
    quotationNo: quotation.quotationNo,
    status: quotation.status,
    total: quotation.total,
  });
}

export async function emitCreditApproved(account: { id: string; customerId: string | null; limit: number }) {
  return emit("creditAccount", account.id, "credit.approved", {
    customerId: account.customerId,
    limit: account.limit,
  });
}

export async function emitDeliveryChanged(delivery: { id: string; orderId: string; status: string }) {
  const map: Record<string, IntegrationEventType> = {
    DISPATCHED: "delivery.dispatched",
    DELIVERED: "delivery.delivered",
    FAILED: "delivery.failed",
  };
  const eventType = map[delivery.status];
  if (!eventType) return false;
  return emit("delivery", delivery.id, eventType, { orderId: delivery.orderId, status: delivery.status });
}

export async function countIntegrationEvents(): Promise<number> {
  return db.integrationEvent.count();
}
