"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "./cart-provider";
import { formatMWK } from "@/lib/money";
import { t, type Lang } from "@/lib/i18n";

function newIdempotencyKey(): string {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function CheckoutForm({
  lang,
  deliveryFee,
  freeAbove,
}: {
  lang: Lang;
  deliveryFee: number;
  freeAbove: number;
}) {
  const { items, subtotal, ready, clear } = useCart();
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    fulfilment: "pickup" as "pickup" | "delivery",
    address: "",
    paymentMethod: "airtel_money",
    notes: "",
    paymentRef: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const cartSignature = items.map((item) => `${item.key}:${item.quantity}`).join(";");
  const [idempotencyKey, setIdempotencyKey] = useState(() => newIdempotencyKey());
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- regenerate key when cart changes
    setIdempotencyKey(newIdempotencyKey());
  }, [cartSignature]);

  const deliveryCharge =
    form.fulfilment === "delivery" &&
    deliveryFee > 0 &&
    !(freeAbove > 0 && subtotal >= freeAbove)
      ? deliveryFee
      : 0;
  const total = subtotal + deliveryCharge;

  const update = (key: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    if (form.name.trim().length < 2) return setError("Please enter your full name.");
    if (form.phone.trim().length < 7) return setError("Please enter a valid Malawi phone number.");

    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim() || null,
          language: lang,
          fulfilment: form.fulfilment,
          address: form.fulfilment === "delivery" ? form.address.trim() : null,
          notes: form.notes.trim() || null,
          paymentMethod: form.paymentMethod,
          paymentRef: form.paymentRef.trim() || null,
          items: items.map((item) => ({
            slug: item.slug,
            options: item.options,
            quantity: item.quantity,
            artworkPath: item.artwork?.path ?? null,
            artworkName: item.artwork?.name ?? null,
            designJson: item.design?.json ?? null,
            designPreview: item.design?.preview ?? null,
          })),
        }),
      });

      const data = (await response.json()) as { orderNo?: string; total?: number; error?: string };
      if (!response.ok || !data.orderNo) {
        setError(data.error ?? "Could not place your order.");
        return;
      }

      clear();
      router.push(`/order/${data.orderNo}?phone=${encodeURIComponent(form.phone.trim())}`);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!ready) {
    return <p className="py-16 text-center text-zinc-500">{t(lang, "common.loading")}</p>;
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-navy-900 dark:text-white">
          {t(lang, "cart.empty")}
        </h1>
        <Link
          href="/#products"
          className="mt-6 inline-block rounded-sm bg-navy-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-800 dark:bg-white dark:text-navy-900"
        >
          {t(lang, "common.continueShopping")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight text-navy-900 sm:text-3xl dark:text-white">
        {t(lang, "checkout.title")}
      </h1>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <form onSubmit={submit} className="space-y-6">
          <fieldset className="space-y-4 rounded-2xl border border-line bg-card p-5 shadow-sm dark:border-navy-800 dark:bg-navy-900">
            <legend className="px-1 text-sm font-semibold text-navy-900 dark:text-white">
              {t(lang, "checkout.contactDetails")}
            </legend>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-ink dark:text-navy-100">
                  {t(lang, "checkout.name")} *
                </span>
                <input
                  required
                  value={form.name}
                  onChange={(event) => update("name", event.target.value)}
                  className="mt-1 h-11 w-full rounded-sm border border-line bg-white px-3.5 text-sm text-ink shadow-sm placeholder:text-muted focus:border-verdigris focus:outline-none focus:ring-4 focus:ring-verdigris/10 dark:border-navy-700 dark:bg-navy-950 dark:text-navy-100"
                  autoComplete="name"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-ink dark:text-navy-100">
                  {t(lang, "checkout.phone")} *
                </span>
                <input
                  required
                  value={form.phone}
                  onChange={(event) => update("phone", event.target.value)}
                  className="mt-1 h-11 w-full rounded-sm border border-line bg-white px-3.5 text-sm text-ink shadow-sm placeholder:text-muted focus:border-verdigris focus:outline-none focus:ring-4 focus:ring-verdigris/10 dark:border-navy-700 dark:bg-navy-950 dark:text-navy-100"
                  placeholder="0999 123 456"
                  autoComplete="tel"
                  inputMode="tel"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-sm font-medium text-ink dark:text-navy-100">
                  {t(lang, "checkout.email")} ({t(lang, "common.optional")})
                </span>
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) => update("email", event.target.value)}
                  className="mt-1 h-11 w-full rounded-sm border border-line bg-white px-3.5 text-sm text-ink shadow-sm placeholder:text-muted focus:border-verdigris focus:outline-none focus:ring-4 focus:ring-verdigris/10 dark:border-navy-700 dark:bg-navy-950 dark:text-navy-100"
                  autoComplete="email"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-sm font-medium text-ink dark:text-navy-100">
                  {t(lang, "checkout.paymentRef")} ({t(lang, "common.optional")})
                </span>
                <input
                  value={form.paymentRef}
                  onChange={(event) => update("paymentRef", event.target.value)}
                  placeholder="Transaction ID or reference (optional)"
                  className="mt-1 h-11 w-full rounded-sm border border-line bg-white px-3.5 text-sm text-ink shadow-sm placeholder:text-muted focus:border-verdigris focus:outline-none focus:ring-4 focus:ring-verdigris/10 dark:border-navy-700 dark:bg-navy-950 dark:text-navy-100"
                />
              </label>
            </div>
          </fieldset>

          <fieldset className="space-y-4 rounded-2xl border border-line bg-card p-5 shadow-sm dark:border-navy-800 dark:bg-navy-900">
            <legend className="px-1 text-sm font-semibold text-navy-900 dark:text-white">
              {t(lang, "checkout.fulfilment")}
            </legend>

            <label className="flex items-start gap-3 text-ink dark:text-navy-100">
              <input
                type="radio"
                name="fulfilment"
                checked={form.fulfilment === "pickup"}
                onChange={() => update("fulfilment", "pickup")}
                className="mt-2 accent-verdigris"
              />
              <span>
                <span className="font-medium">{t(lang, "checkout.pickup")}</span>
              </span>
            </label>
            <label className="flex items-start gap-3 text-ink dark:text-navy-100">
              <input
                type="radio"
                name="fulfilment"
                checked={form.fulfilment === "delivery"}
                onChange={() => update("fulfilment", "delivery")}
                className="mt-2 accent-verdigris"
              />
              <span>
                <span className="font-medium">{t(lang, "checkout.delivery")}</span>
              </span>
            </label>

            {form.fulfilment === "delivery" && (
              <label className="block">
                <span className="text-sm font-medium text-ink dark:text-navy-100">
                  {t(lang, "checkout.address")} *
                </span>
                <textarea
                  required={form.fulfilment === "delivery"}
                  value={form.address}
                  onChange={(event) => update("address", event.target.value)}
                  rows={2}
                  autoComplete="street-address"
                  className="mt-1 w-full rounded-sm border border-line bg-white px-3.5 py-2.5 text-sm text-ink shadow-sm placeholder:text-muted focus:border-verdigris focus:outline-none focus:ring-4 focus:ring-verdigris/10 dark:border-navy-700 dark:bg-navy-950 dark:text-navy-100"
                />
              </label>
            )}

            <label className="block">
              <span className="text-sm font-medium text-ink dark:text-navy-100">
                {t(lang, "checkout.notes")} ({t(lang, "common.optional")})
              </span>
              <textarea
                value={form.notes}
                onChange={(event) => update("notes", event.target.value)}
                rows={2}
                className="mt-1 w-full rounded-sm border border-line bg-white px-3.5 py-2.5 text-sm text-ink shadow-sm placeholder:text-muted focus:border-verdigris focus:outline-none focus:ring-4 focus:ring-verdigris/10 dark:border-navy-700 dark:bg-navy-950 dark:text-navy-100"
              />
            </label>
          </fieldset>

          <fieldset className="space-y-3 rounded-2xl border border-line bg-card p-5 shadow-sm dark:border-navy-800 dark:bg-navy-900">
            <legend className="px-1 text-sm font-semibold text-navy-900 dark:text-white">
              {t(lang, "checkout.paymentMethod")}
            </legend>

            <label className="flex items-center gap-3 text-ink dark:text-navy-100">
              <input
                type="radio"
                name="paymentMethod"
                checked={form.paymentMethod === "airtel_money"}
                onChange={() => update("paymentMethod", "airtel_money")}
                className="accent-blue-600"
              />
              <span>{t(lang, "payment.airtel")}</span>
            </label>
            <label className="flex items-center gap-3 text-ink dark:text-navy-100">
              <input
                type="radio"
                name="paymentMethod"
                checked={form.paymentMethod === "mpamba"}
                onChange={() => update("paymentMethod", "mpamba")}
                className="accent-blue-600"
              />
              <span>{t(lang, "payment.mpamba")}</span>
            </label>
            <label className="flex items-center gap-3 text-ink dark:text-navy-100">
              <input
                type="radio"
                name="paymentMethod"
                checked={form.paymentMethod === "bank_transfer"}
                onChange={() => update("paymentMethod", "bank_transfer")}
                className="accent-blue-600"
              />
              <span>{t(lang, "payment.bank")}</span>
            </label>
            <label className="flex items-center gap-3 text-ink dark:text-navy-100">
              <input
                type="radio"
                name="paymentMethod"
                checked={form.paymentMethod === "cash"}
                onChange={() => update("paymentMethod", "cash")}
                className="accent-blue-600"
              />
              <span>{t(lang, "payment.cash")}</span>
            </label>
          </fieldset>

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-sm bg-navy-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-navy-900 dark:hover:bg-navy-100"
          >
            {submitting ? "…" : t(lang, "checkout.placeOrder")}
          </button>
        </form>

        <aside className="h-fit rounded-2xl border border-line bg-card p-5 shadow-sm dark:border-navy-800 dark:bg-navy-900">
          <h2 className="font-semibold text-navy-900 dark:text-white">Order summary</h2>
          <ul className="mt-3 space-y-3 text-sm">
            {items.map((item) => (
              <li key={item.key} className="flex justify-between gap-3">
                <span>
                  <span className="font-medium text-ink dark:text-navy-100">{item.productName}</span>
                  <span className="block text-xs text-muted dark:text-navy-100/60">{item.optionsLabel}</span>
                  <span className="text-xs text-muted dark:text-navy-100/60">× {item.quantity}</span>
                </span>
                <span className="font-medium text-ink dark:text-navy-100">{formatMWK(item.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 space-y-1 border-t border-line pt-3 text-sm dark:border-navy-800">
            <div className="flex justify-between text-muted dark:text-navy-100/70">
              <span>{t(lang, "common.subtotal")}</span>
              <span>{formatMWK(subtotal)}</span>
            </div>
            <div className="flex justify-between text-muted dark:text-navy-100/70">
              <span>{t(lang, "common.deliveryFee")}</span>
              <span>{deliveryCharge === 0 ? t(lang, "common.free") : formatMWK(deliveryCharge)}</span>
            </div>
            <div className="flex justify-between border-t border-line pt-2 font-semibold text-navy-900 dark:border-navy-800 dark:text-white">
              <span>{t(lang, "common.total")}</span>
              <span>{formatMWK(total)}</span>
            </div>
          </div>
          <p className="mt-4 text-xs text-muted dark:text-navy-100/60">
            You will see the exact amount and payment instructions on the next page. Please confirm on WhatsApp
            after paying so we can start printing.
          </p>
        </aside>
      </div>
    </div>
  );
}