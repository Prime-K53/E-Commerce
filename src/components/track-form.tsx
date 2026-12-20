"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Clock, MapPin, MessageCircle, Package, Truck } from "lucide-react";
import { formatMWK } from "@/lib/money";
import { STATUS_META, TIMELINE_STATUSES } from "@/lib/orders";
import type { PublicOrder } from "@/lib/orders-service";
import { waLink } from "@/lib/whatsapp";
import { t, type Lang } from "@/lib/i18n";

export function TrackForm({
  lang,
  supportWhatsApp = "",
}: {
  lang: Lang;
  supportWhatsApp?: string;
}) {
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
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, "track.notFound"));
    } finally {
      setLoading(false);
    }
  };

  const helpHref = supportWhatsApp
    ? waLink(supportWhatsApp, "Hello Prime Printing, I need help with an order.")
    : null;

  return (
    <div className="pp-screen mx-auto w-full max-w-3xl px-4 pb-6 pt-4 sm:px-6 sm:pt-8 lg:py-12">
      <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-verdigris">
        Prime Printing
      </p>
      <h1 className="mt-0.5 font-display text-[24px] font-semibold tracking-tight text-navy-900 sm:text-[30px]">
        {t(lang, "track.title")}
      </h1>
      <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted">
        Enter your order number and the phone number you used when you ordered.
      </p>

      <form
        onSubmit={search}
        className="mt-4 rounded-xl border border-line bg-card p-4 shadow-sm sm:p-5"
      >
        <div className="grid gap-3.5 sm:grid-cols-2">
          <label className="block">
            <span className="text-[12.5px] font-medium text-ink">
              {t(lang, "track.orderNo")} <span className="text-crimson">*</span>
            </span>
            <input
              required
              value={orderNo}
              onChange={(event) => setOrderNo(event.target.value)}
              placeholder="PP-0001"
              autoCapitalize="characters"
              autoComplete="off"
              className="pp-field mt-1 font-mono uppercase"
            />
          </label>
          <label className="block">
            <span className="text-[12.5px] font-medium text-ink">
              {t(lang, "track.phone")} <span className="text-crimson">*</span>
            </span>
            <input
              required
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="0999 123 456"
              inputMode="tel"
              autoComplete="tel"
              className="pp-field mt-1"
            />
          </label>
        </div>
        <button type="submit" disabled={loading} className="pp-btn-primary mt-4 w-full sm:w-auto">
          {loading ? t(lang, "common.loading") : t(lang, "track.search")}
          {!loading && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-3 rounded-lg bg-crimson-soft p-3 text-[12.5px] text-crimson">
          {error}
        </p>
      )}

      {result && <OrderResult order={result} lang={lang} />}

      <div className="mt-4 rounded-xl border border-line bg-white p-4 shadow-sm">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-verdigris-soft text-verdigris">
            <MessageCircle className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13.5px] font-semibold text-navy-900">Need help with an order?</p>
            <p className="mt-0.5 text-[12px] leading-relaxed text-ink-muted">
              Message us with your order number. We reply during working hours, Mon – Sat, 07:30 – 17:30.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {helpHref ? (
                <a
                  href={helpHref}
                  target="_blank"
                  rel="noreferrer"
                  className="pp-btn-primary !min-h-10 !px-3.5 !text-[12.5px]"
                >
                  WhatsApp support
                </a>
              ) : (
                <Link href="/request-quote" className="pp-btn-primary !min-h-10 !px-3.5 !text-[12.5px]">
                  Contact us
                </Link>
              )}
              <Link href="/account/orders" className="pp-btn-secondary !min-h-10 !px-3.5 !text-[12.5px]">
                My orders
              </Link>
            </div>
          </div>
        </div>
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
  const isTerminal = currentIndex === steps.length - 1;
  const statusLabel = order.statusLabel[order.language === "ny" ? "ny" : "en"];

  return (
    <div className="mt-4 space-y-3">
      {/* Status header */}
      <section className="rounded-xl border border-line bg-card p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[16px] font-semibold tabular-nums text-navy-900">
            {order.orderNo}
          </p>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-verdigris-soft px-3 py-1 text-[11.5px] font-semibold text-verdigris">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {statusLabel}
          </span>
        </div>
        <p className="mt-1 text-[12px] text-ink-muted">
          {order.name} ·{" "}
          {order.fulfilment === "delivery" ? "Delivery" : "Pickup at shop"}
        </p>
        {order.onHold && (
          <p className="mt-2 rounded-lg bg-ochre-soft p-3 text-[12.5px] text-ochre-600">
            On hold: {order.onHoldReason ?? "Contact us for an update."}
          </p>
        )}
        {order.paymentRef && (
          <p className="mt-1 text-[11.5px] text-ink-subtle">Payment reference: {order.paymentRef}</p>
        )}

        {/* Progress timeline */}
        <ol className="mt-5">
          {steps.map((step, index) => {
            const state =
              currentIndex < 0
                ? "todo"
                : index < currentIndex || (isTerminal && index === currentIndex)
                  ? "done"
                  : index === currentIndex
                    ? "current"
                    : "todo";
            const label =
              step === "PENDING_PAYMENT"
                ? t(lang, "order.pendingPayment")
                : STATUS_META[step as keyof typeof STATUS_META]?.[lang] ?? step;
            return (
              <li key={step} className="relative flex items-start gap-3 pb-4 last:pb-0">
                {index < steps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`absolute left-[11px] top-6 h-[calc(100%-1.25rem)] w-0.5 rounded-full ${
                      index < currentIndex ? "bg-verdigris" : "bg-line"
                    }`}
                  />
                )}
                <span
                  className={`relative z-10 grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] font-bold ${
                    state === "done"
                      ? "bg-verdigris text-white"
                      : state === "current"
                        ? "border-2 border-verdigris bg-white text-verdigris"
                        : "border border-line bg-white text-ink-subtle"
                  }`}
                >
                  {state === "done" ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : index + 1}
                </span>
                <span
                  className={`min-w-0 pt-0.5 text-[13px] leading-snug ${
                    state === "todo"
                      ? "text-ink-subtle"
                      : state === "current"
                        ? "font-semibold text-navy-900"
                        : "font-medium text-ink"
                  }`}
                >
                  {label}
                  {state === "current" && (
                    <span className="block text-[11.5px] font-normal text-ink-muted">
                      Current stage
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Delivery information */}
      <section className="rounded-xl border border-line bg-card p-4 shadow-sm sm:p-5">
        <h2 className="flex items-center gap-2 text-[13.5px] font-semibold text-navy-900">
          {order.fulfilment === "delivery" ? (
            <Truck className="h-4 w-4 text-verdigris" aria-hidden="true" />
          ) : (
            <Package className="h-4 w-4 text-verdigris" aria-hidden="true" />
          )}
          {order.fulfilment === "delivery" ? "Delivery information" : "Collection"}
        </h2>
        {order.fulfilment === "delivery" ? (
          <p className="mt-2 flex items-start gap-2 text-[12.5px] leading-relaxed text-ink-muted">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ink-subtle" aria-hidden="true" />
            <span>{order.address ?? "Address on file"}</span>
          </p>
        ) : (
          <p className="mt-2 text-[12.5px] leading-relaxed text-ink-muted">
            Collect from Prime Printing, Dedza Boma, during working hours (Mon – Sat, 07:30 – 17:30).
            Bring your order number.
          </p>
        )}
        <p className="mt-2 text-[11.5px] text-ink-subtle">
          Order placed {new Date(order.createdAt).toLocaleString()}
        </p>
      </section>

      {/* Items */}
      <section className="rounded-xl border border-line bg-card p-4 shadow-sm sm:p-5">
        <h2 className="text-[13.5px] font-semibold text-navy-900">Items</h2>
        <ul className="mt-2 divide-y divide-line text-[12.5px]">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-3 py-2.5">
              <span className="min-w-0">
                <span className="block font-medium text-ink">{item.productName}</span>
                <span className="block text-[11.5px] leading-snug text-ink-muted">
                  {item.optionsLabel}
                </span>
                <span className="text-[11.5px] text-ink-subtle">× {item.quantity}</span>
              </span>
              <span className="shrink-0 font-mono font-medium tabular-nums text-ink">
                {formatMWK(item.lineTotal)}
              </span>
            </li>
          ))}
        </ul>
        <dl className="mt-2 space-y-1.5 border-t border-line pt-3 text-[12.5px]">
          <div className="flex justify-between text-ink-muted">
            <dt>{t(lang, "common.subtotal")}</dt>
            <dd className="font-mono tabular-nums">{formatMWK(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between text-ink-muted">
            <dt>{t(lang, "common.deliveryFee")}</dt>
            <dd className="font-mono tabular-nums">
              {order.deliveryFee === 0 ? t(lang, "common.free") : formatMWK(order.deliveryFee)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-line pt-2 text-[15px] font-semibold text-navy-900">
            <dt>{t(lang, "common.total")}</dt>
            <dd className="font-mono tabular-nums">{formatMWK(order.total)}</dd>
          </div>
        </dl>
      </section>

      {/* Full event history */}
      <section className="rounded-xl border border-line bg-card p-4 shadow-sm sm:p-5">
        <h2 className="text-[13.5px] font-semibold text-navy-900">{t(lang, "track.timeline")}</h2>
        <ul className="mt-3 space-y-3">
          {order.events.map((event) => (
            <li key={event.status + event.createdAt} className="flex items-start gap-2.5 text-[12px]">
              <span
                aria-hidden="true"
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-verdigris"
              />
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-ink">
                  {event.label}
                  {event.note ? ` — ${event.note}` : ""}
                </span>
                <span className="mt-0.5 block text-[11px] text-ink-subtle">
                  {new Date(event.createdAt).toLocaleString()}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
