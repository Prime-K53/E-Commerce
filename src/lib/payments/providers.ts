import { db } from "@/lib/db";

export const PAYMENT_METHODS = [
  "airtel_money",
  "mpamba",
  "bank_transfer",
  "cash",
  "cash_on_delivery",
  "cash_on_collection",
  "credit",
  "pay_later",
] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export interface PaymentProvider {
  method: PaymentMethod;
  /** Provider is operational only when actually configured. */
  configured(): boolean;
  initiate?(order: { orderNo: string; total: number }): Promise<{ ok: boolean; error?: string; providerRef?: string }>;
  verify?(payload: unknown): Promise<{ ok: boolean; providerRef?: string; status?: string }>;
}

const providers = new Map<string, PaymentProvider>();

export function registerProvider(provider: PaymentProvider): void {
  providers.set(provider.method, provider);
}

export function getProvider(method: string): PaymentProvider | undefined {
  return providers.get(method);
}

export function operationalMethods(): PaymentMethod[] {
  return PAYMENT_METHODS.filter((m) => {
    const p = providers.get(m);
    return !p || p.configured();
  }) as PaymentMethod[];
}
