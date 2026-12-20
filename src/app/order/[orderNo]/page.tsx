import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, MapPin, MessageCircle, Truck } from "lucide-react";
import { normalizeMwPhone, waLink } from "@/lib/whatsapp";
import { getLang } from "@/lib/lang";
import { getOrderByNo } from "@/lib/orders-service";
import { getSettings } from "@/lib/settings";
import { formatMWK } from "@/lib/money";
import { STATUS_META, type OrderStatus } from "@/lib/orders";
import { t, type Lang } from "@/lib/i18n";
import { safeFileUrl, artworkAccessUrl } from "@/lib/order-files";

export const metadata = { robots: { index: false, follow: false } };

function optionLabels(json: string | null, lang: Lang): string {
  if (!json) return "";
  try {
    const parsed = JSON.parse(json) as { key: string; labelEn: string; labelNy: string }[];
    return parsed.map((o) => (lang === "ny" ? o.labelNy : o.labelEn)).join(" · ");
  } catch {
    return "";
  }
}

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNo: string }>;
  searchParams: Promise<{ phone?: string }>;
}) {
  const { orderNo } = await params;
  const { phone } = await searchParams;
  const lang = await getLang();
  const order = await getOrderByNo(orderNo);
  const settings = await getSettings();

  if (!order || !phone || normalizeMwPhone(order.phone) !== normalizeMwPhone(phone)) {
    return <AccessPrompt lang={lang} />;
  }

  const status = order.status as OrderStatus;
  const statusLabel = STATUS_META[status]?.[lang] ?? order.status;
  const adminPhone = normalizeMwPhone(
    settings["notify.adminWhatsapp"] || settings["shop.whatsapp"] || ""
  );
  const paymentMessage = [
    `I've paid for order ${order.orderNo}`,
    `Name: ${order.name}`,
    `Phone: ${order.phone}`,
    `Amount: MK ${order.total.toLocaleString("en-US")}`,
    `Method: ${order.paymentMethod ?? ""}`,
  ].join("\n");

  const paymentDetails =
    order.paymentMethod === "cash"
      ? lang === "ny"
        ? "Chonde ndalama zofunika pa kudzitenga pa shapu."
        : "Please pay the exact amount when you collect your order."
      : settings[
          order.paymentMethod === "mpamba"
            ? "payment.mpamba"
            : order.paymentMethod === "bank_transfer"
              ? "payment.bank"
              : "payment.airtel"
        ] ?? "Send the money to the number provided by the shop.";

  const paymentLabels: Record<string, string> = {
    airtel_money: t(lang, "payment.airtel"),
    mpamba: t(lang, "payment.mpamba"),
    bank_transfer: t(lang, "payment.bank"),
    cash: t(lang, "payment.cash"),
  };

  return (
    <div className="pp-screen mx-auto w-full max-w-3xl px-4 pb-6 pt-4 sm:px-6 sm:pt-8 lg:py-12">
      {/* Confirmation / status header */}
      <section className="relative overflow-hidden rounded-xl bg-navy-900 p-5 text-white sm:p-7">
        <div aria-hidden="true" className="pp-grid-dark absolute inset-0" />
        <div className="relative">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-white/70">
                <CheckCircle2 className="h-4 w-4 text-ochre-300" aria-hidden="true" />
                {t(lang, "order.thanksTitle")}
              </p>
              <p className="mt-2 text-[11.5px] text-white/70">{t(lang, "order.orderNo")}</p>
              <h1 className="font-mono text-[28px] font-semibold leading-tight tracking-tight sm:text-[34px]">
                {order.orderNo}
              </h1>
            </div>
            <span className="shrink-0 rounded-full bg-white/15 px-3 py-1 text-[11.5px] font-semibold">
              {statusLabel}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {order.onHold && (
              <span className="rounded-full bg-ochre-400 px-3 py-1 text-[11.5px] font-semibold text-navy-950">
                On hold
              </span>
            )}
            <span className="font-mono text-[20px] font-semibold tabular-nums">
              {formatMWK(order.total)}
            </span>
          </div>
          {order.onHold && (
            <p className="mt-2 rounded-lg bg-white/10 p-2.5 text-[12px] text-ochre-200">
              On hold: {order.onHoldReason ?? "We will update you shortly."}
            </p>
          )}
          <p className="mt-2.5 text-[12.5px] leading-relaxed text-white/75">
            {t(lang, "order.thanksBody")}
          </p>
        </div>
      </section>

      {/* Payment instructions */}
      <section className="mt-3 rounded-xl border border-line bg-card p-4 shadow-sm sm:p-6">
        <h2 className="flex items-center gap-2 text-[14px] font-semibold text-navy-900">
          <Clock className="h-4 w-4 text-verdigris" aria-hidden="true" />
          {t(lang, "order.howToPay")}
        </h2>
        <div className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-surface-muted p-3">
          <span className="min-w-0">
            <span className="block text-[11px] text-ink-muted">
              {paymentLabels[order.paymentMethod ?? ""] ?? order.paymentMethod ?? ""}
            </span>
            <span className="block font-mono text-[18px] font-semibold tabular-nums text-navy-900">
              {formatMWK(order.total)}
            </span>
          </span>
          <span className="shrink-0 rounded-full bg-ochre-soft px-2.5 py-1 text-[11px] font-semibold text-ochre-600">
            {t(lang, "order.pendingPayment")}
          </span>
        </div>
        <p className="mt-3 whitespace-pre-wrap text-[12.5px] leading-relaxed text-ink-muted">
          {paymentDetails}
        </p>
        {order.paymentRef && (
          <p className="mt-2 text-[12.5px] text-ink-muted">
            Reference: <span className="font-medium text-ink">{order.paymentRef}</span>
          </p>
        )}
        <a
          href={adminPhone ? waLink(adminPhone, paymentMessage) : undefined}
          target="_blank"
          rel="noreferrer"
          className="pp-btn-primary mt-4 w-full sm:w-auto"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          {t(lang, "order.confirmOnWhatsapp")}
        </a>
        <p className="mt-2 text-[11.5px] leading-relaxed text-ink-subtle">
          Include your order number in the WhatsApp message. We confirm payment before printing starts.
        </p>
      </section>

      {/* Items */}
      <section className="mt-3 rounded-xl border border-line bg-card p-4 shadow-sm sm:p-6">
        <h2 className="text-[14px] font-semibold text-navy-900">Items</h2>
        <ul className="mt-2 divide-y divide-line">
          {order.items.map((item) => (
            <li key={item.id} className="py-3 first:pt-1 last:pb-0">
              <div className="flex justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[13.5px] font-semibold text-navy-900">{item.productName}</p>
                  <p className="text-[11.5px] leading-snug text-ink-muted">
                    {optionLabels(item.optionsJson, lang)}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] tabular-nums text-ink-subtle">
                    {formatMWK(item.unitPrice)} × {item.quantity}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-[13px] font-semibold tabular-nums text-ink">
                  {formatMWK(item.lineTotal)}
                </span>
              </div>
              {(item.artworkPath || item.designPreview) && (
                <div className="mt-2 flex flex-wrap items-center gap-3 text-[12px]">
                  <FileLink value={item.artworkPath} label={item.artworkName ?? "Print file"} />
                  <FileLink value={item.designPreview} label="Design preview" />
                </div>
              )}
              {item.prepressWarnings && (
                <p className="mt-2 rounded-lg bg-ochre-soft p-3 text-[11.5px] leading-relaxed text-ochre-600">
                  <strong>{t(lang, "order.prepressReview")}:</strong> {item.prepressWarnings}
                </p>
              )}
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1.5 border-t border-line pt-3 text-[12.5px]">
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

      {/* Contact + fulfilment */}
      <section className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-card p-4 text-[12.5px] shadow-sm sm:p-5">
          <h2 className="text-[13.5px] font-semibold text-navy-900">
            {t(lang, "checkout.contactDetails")}
          </h2>
          <p className="mt-2 leading-relaxed text-ink-muted">
            {order.name}
            <br />
            {order.phone}
            {order.email ? (
              <>
                <br />
                {order.email}
              </>
            ) : null}
          </p>
        </div>
        <div className="rounded-xl border border-line bg-card p-4 text-[12.5px] shadow-sm sm:p-5">
          <h2 className="flex items-center gap-2 text-[13.5px] font-semibold text-navy-900">
            {order.fulfilment === "delivery" ? (
              <Truck className="h-4 w-4 text-verdigris" aria-hidden="true" />
            ) : (
              <MapPin className="h-4 w-4 text-verdigris" aria-hidden="true" />
            )}
            {order.fulfilment === "delivery"
              ? t(lang, "checkout.delivery")
              : t(lang, "checkout.pickup")}
          </h2>
          <p className="mt-2 leading-relaxed text-ink-muted">
            {order.fulfilment === "delivery" ? order.address ?? "—" : t(lang, "checkout.pickup")}
          </p>
          {order.notes && (
            <p className="mt-2 text-ink-muted">
              {t(lang, "order.notes")}: {order.notes}
            </p>
          )}
        </div>
      </section>

      {/* Timeline */}
      <section className="mt-3 rounded-xl border border-line bg-card p-4 shadow-sm sm:p-6">
        <h2 className="text-[14px] font-semibold text-navy-900">{t(lang, "track.timeline")}</h2>
        <ul className="mt-3 space-y-3">
          {order.events.map((event) => (
            <li key={event.id} className="flex items-start gap-2.5 text-[12.5px]">
              <span
                aria-hidden="true"
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-verdigris"
              />
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-ink">
                  {STATUS_META[event.status as OrderStatus]?.[lang] ?? event.status}
                  {event.note && <span className="font-normal text-ink-muted"> — {event.note}</span>}
                </span>
                <span className="mt-0.5 block text-[11px] text-ink-subtle">
                  {new Date(event.createdAt).toLocaleString()}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <Link
          href={`/track?orderNo=${encodeURIComponent(order.orderNo)}`}
          className="pp-btn-primary w-full sm:w-auto"
        >
          {t(lang, "order.trackYourOrder")}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link href="/shop" className="pp-btn-secondary w-full sm:w-auto">
          {t(lang, "common.continueShopping")}
        </Link>
      </div>
    </div>
  );
}

function FileLink({ value, label }: { value: string | null; label: string }) {
  const href = artworkAccessUrl(value) ?? safeFileUrl(value);
  if (!href) return value ? <span className="text-ink-subtle">{label}</span> : null;
  return (
    <a href={href} target="_blank" rel="noreferrer" className="font-medium text-verdigris underline underline-offset-2">
      {label}
    </a>
  );
}

function AccessPrompt({ lang }: { lang: Lang }) {
  return (
    <div className="pp-screen mx-auto flex min-h-[62vh] w-full max-w-md flex-col items-center justify-center px-6 py-12 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-full bg-surface-muted text-ink-subtle">
        <MapPin className="h-6 w-6" aria-hidden="true" />
      </span>
      <h1 className="mt-4 font-display text-[22px] font-semibold text-navy-900">Order not found</h1>
      <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">
        Check your order number and the phone number used for the order. Your order number looks like
        PP-0001.
      </p>
      <Link href="/track" className="pp-btn-primary mt-5 w-full">
        {t(lang, "track.title")}
      </Link>
    </div>
  );
}
