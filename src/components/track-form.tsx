"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { formatMWK } from "@/lib/money";
import { STATUS_META, TIMELINE_STATUSES } from "@/lib/orders";
import type { PublicOrder } from "@/lib/orders-service";
import { t, type Lang } from "@/lib/i18n";

const inputClass =
  "mt-1 h-11 w-full rounded-sm border border-line bg-white px-3.5 text-sm text-ink shadow-sm placeholder:text-muted focus:border-verdigris focus:outline-none focus:ring-4 focus:ring-verdigris/10 dark:border-navy-700 dark:bg-navy-950 dark:text-navy-100 dark:placeholder:text-navy-100/50";

const buttonClass =
  "inline-flex w-full items-center justify-center gap-2 rounded-sm bg-navy-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-navy-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-navy-900/30 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto dark:bg-white dark:text-navy-900 dark:hover:bg-navy-100";

export function TrackForm({ lang }: { lang: Lang }) {
  const [orderNo, setOrderNo] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PublicOrder | null>(null);
  const [error, setError] = useState("");

  const search = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch(
        `/api/orders/track?orderNo=${encodeURIComponent(orderNo.trim())}&phone=${encodeURIComponent(phone.trim())}`
      );
      const data = (await response.json()) as PublicOrder | { error?: string };
      if (!response.ok) throw new Error((data as { error?: string }).error ?? "No order found");
      setResult(data as PublicOrder);
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, "track.notFound"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="rounded-3xl border border-line bg-card p-5 shadow-sm sm:p-8 dark:border-navy-800 dark:bg-navy-900">
        <span className="mb-3 block h-1 w-10 rounded-full bg-accent-500" />
        <h1 className="text-2xl font-semibold tracking-tight text-navy-900 sm:text-3xl dark:text-white">
          {t(lang, "track.title")}
        </h1>

        <form onSubmit={search} className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium text-ink dark:text-navy-100">
              {t(lang, "track.orderNo")} *
            </span>
            <input
              required
              value={orderNo}
              onChange={(event) => setOrderNo(event.target.value)}
              placeholder="PP-0001"
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-ink dark:text-navy-100">
              {t(lang, "track.phone")} *
            </span>
            <input
              required
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="0999 123 456"
              className={inputClass}
            />
          </label>
          <div className="sm:col-span-2">
            <button type="submit" disabled={loading} className={buttonClass}>
              {loading ? t(lang, "common.loading") : t(lang, "track.search")}
              {!loading && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
        </form>

        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
            {error}
          </p>
        )}

        {result && <OrderResult order={result} lang={lang} />}
      </div>
    </div>
  );
}

function OrderResult({ order, lang }: { order: PublicOrder; lang: Lang }) {
  const steps = [
    ...TIMELINE_STATUSES,
    order.fulfilment === "delivery" ? "DELIVERED" : "COLLECTED",
  ] as const;
  const currentIndex = steps.indexOf(order.status as (typeof steps)[number]);
  const doneCount = currentIndex >= 0 ? currentIndex + 1 : 0;

  return (
    <div className="mt-8 space-y-6">
      <div className="rounded-2xl border border-line bg-card p-5 shadow-sm sm:p-6 dark:border-navy-800 dark:bg-navy-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-lg font-semibold text-navy-900 dark:text-white">{order.orderNo}</p>
          <span className="rounded-full bg-verdigris-soft px-3 py-1 text-sm font-medium text-verdigris dark:bg-navy-800 dark:text-blue-300">
            {order.statusLabel[order.language === "ny" ? "ny" : "en"]}
          </span>
          {order.onHold && (
            <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-900 dark:bg-amber-900 dark:text-amber-200">
              On hold
            </span>
          )}
        </div>
        <p className="mt-1 text-sm text-muted dark:text-navy-100/70">{order.name}</p>
        {order.onHold && (
          <p className="mt-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-200">
            On hold: {order.onHoldReason ?? "Contact us for an update."}
          </p>
        )}
        {order.paymentRef && (
          <p className="mt-1 text-xs text-muted dark:text-navy-100/60">Reference: {order.paymentRef}</p>
        )}

        <ol className="mt-6 space-y-3">
          {steps.map((step, index) => {
            const state = index < doneCount ? "done" : index === doneCount ? "current" : "todo";
            return (
              <li key={step} className="flex items-start gap-3">
                <span
                  className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${
                    state === "done"
                      ? "bg-navy-900 text-white dark:bg-white dark:text-navy-900"
                      : state === "current"
                        ? "border-2 border-verdigris bg-white text-verdigris dark:bg-navy-900"
                        : "border border-line text-muted"
                  }`}
                >
                  {state === "done" ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : ""}
                </span>
                <span className={state === "todo" ? "text-muted" : "font-medium text-ink dark:text-navy-100"}>
                  {step === "PENDING_PAYMENT"
                    ? t(lang, "order.pendingPayment")
                    : STATUS_META[step as keyof typeof STATUS_META]?.[lang] ?? step}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="rounded-2xl border border-line bg-card p-5 shadow-sm sm:p-6 dark:border-navy-800 dark:bg-navy-900">
        <h2 className="font-semibold text-navy-900 dark:text-white">{t(lang, "track.timeline")}</h2>
        <ul className="mt-3 space-y-2 text-sm text-muted dark:text-navy-100/70">
          {order.events.map((event) => (
            <li key={event.status + event.createdAt} className="flex justify-between gap-3">
              <span>
                {event.label}
                {event.note ? ` — ${event.note}` : ""}
              </span>
              <span className="shrink-0 text-xs text-muted dark:text-navy-100/60">
                {new Date(event.createdAt).toLocaleString()}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl border border-line bg-card p-5 shadow-sm sm:p-6 dark:border-navy-800 dark:bg-navy-900">
        <h2 className="font-semibold text-navy-900 dark:text-white">Items</h2>
        <ul className="mt-3 space-y-3 text-sm">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-3">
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
            <span>{formatMWK(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-muted dark:text-navy-100/70">
            <span>{t(lang, "common.deliveryFee")}</span>
            <span>{order.deliveryFee === 0 ? t(lang, "common.free") : formatMWK(order.deliveryFee)}</span>
          </div>
          <div className="flex justify-between border-t border-line pt-2 font-semibold text-navy-900 dark:border-navy-800 dark:text-white">
            <span>{t(lang, "common.total")}</span>
            <span>{formatMWK(order.total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}