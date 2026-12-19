import { db } from "@/lib/db";
import { registerProvider, type PaymentMethod } from "./providers";

function envConfigured(keys: string[]): boolean {
  return keys.every((k) => Boolean(process.env[k]));
}

// Mobile money providers: operational only with configured business numbers/keys.
registerProvider({
  method: "airtel_money",
  configured: () => envConfigured(["AIRTEL_MONEY_NUMBER"]),
});

registerProvider({
  method: "mpamba",
  configured: () => envConfigured(["MPAMBA_NUMBER"]),
});

registerProvider({
  method: "bank_transfer",
  configured: () => true, // bank details always displayed; verification via reconciliation only
});

registerProvider({
  method: "cash",
  configured: () => true,
});

registerProvider({
  method: "cash_on_delivery",
  configured: () => true,
});

registerProvider({
  method: "cash_on_collection",
  configured: () => true,
});

registerProvider({
  method: "credit",
  configured: () => true,
});

registerProvider({
  method: "pay_later",
  configured: () => true,
});
