import Link from "next/link";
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
    return <AccessPrompt />;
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
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <div className="rounded-xl bg-zinc-900 p-6 text-white sm:p-8">
        <p className="text-sm text-zinc-300">{t(lang, "order.orderNo")}</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">{order.orderNo}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-white/15 px-3 py-1 text-sm font-medium">{statusLabel}</span>
          {order.onHold && (
            <span className="rounded-full bg-amber-300 px-3 py-1 text-sm font-medium text-amber-950">
              On hold
            </span>
          )}
          <span className="text-lg font-semibold">{formatMWK(order.total)}</span>
        </div>
        {order.onHold && (
          <p className="mt-2 text-sm text-amber-200">
            On hold: {order.onHoldReason ?? "We will update you shortly."}
          </p>
        )}
        <p className="mt-3 text-sm text-zinc-300">{t(lang, "order.thanksBody")}</p>
      </div>

      <section className="mt-6 rounded-xl border border-zinc-200 p-5 dark:border-zinc-800">
        <h2 className="font-semibold">{t(lang, "order.howToPay")}</h2>
        <p className="mt-2 font-medium">
          {paymentLabels[order.paymentMethod ?? ""] ?? order.paymentMethod ?? ""} —{" "}
          {formatMWK(order.total)}
        </p>
        <p className="mt-2 whitespace-pre-wrap text-sm text-zinc-700 dark:text-zinc-300">
          {paymentDetails}
        </p>
        {order.paymentRef && (
          <p className="mt-2 text-sm text-zinc-700 dark:text-zinc-300">
            Reference: <span className="font-medium">{order.paymentRef}</span>
          </p>
        )}
        <a
          href={adminPhone ? waLink(adminPhone, paymentMessage) : undefined}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-block rounded-lg bg-zinc-900 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {t(lang, "order.confirmOnWhatsapp")}
        </a>
        <p className="mt-2 text-xs text-zinc-500">
          {t(lang, "order.pendingPayment")}. Include your order number in the WhatsApp message.
        </p>
      </section>

      <section className="mt-6 rounded-xl border border-zinc-200 p-5 dark:border-zinc-800">
        <h2 className="font-semibold">Items</h2>
        <ul className="mt-3 divide-y divide-zinc-200 dark:divide-zinc-800">
          {order.items.map((item) => (
            <li key={item.id} className="py-3 first:pt-0 last:pb-0">
              <div className="flex justify-between gap-3">
                <div>
                  <p className="font-medium">{item.productName}</p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    {optionLabels(item.optionsJson, lang)}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {formatMWK(item.unitPrice)} × {item.quantity}
                  </p>
                </div>
                <span className="font-medium">{formatMWK(item.lineTotal)}</span>
              </div>
              {(item.artworkPath || item.designPreview) && (
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                    <FileLink value={item.artworkPath} label={item.artworkName ?? "Print file"} />
                    <FileLink value={item.designPreview} label="Design preview" />
                  </div>
                )}
                {item.prepressWarnings && (
                  <p className="mt-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                    <strong>{t(lang, "order.prepressReview")}:</strong> {item.prepressWarnings}
                  </p>
                )}
            </li>
          ))}
        </ul>
        <div className="mt-3 space-y-1 border-t border-zinc-200 pt-3 text-sm dark:border-zinc-800">
          <div className="flex justify-between">
            <span>{t(lang, "common.subtotal")}</span>
            <span>{formatMWK(order.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>{t(lang, "common.deliveryFee")}</span>
            <span>{order.deliveryFee === 0 ? t(lang, "common.free") : formatMWK(order.deliveryFee)}</span>
          </div>
          <div className="flex justify-between font-semibold">
            <span>{t(lang, "common.total")}</span>
            <span>{formatMWK(order.total)}</span>
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-zinc-200 p-5 text-sm dark:border-zinc-800">
          <h2 className="font-semibold">{t(lang, "checkout.contactDetails")}</h2>
          <p className="mt-2 text-zinc-700 dark:text-zinc-300">
            {order.name}
            <br />
            {order.phone}
            {order.email ? <>
              <br />
              {order.email}
            </> : null}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200 p-5 text-sm dark:border-zinc-800">
          <h2 className="font-semibold">
            {order.fulfilment === "delivery" ? t(lang, "checkout.delivery") : t(lang, "checkout.pickup")}
          </h2>
          <p className="mt-2 text-zinc-700 dark:text-zinc-300">
            {order.fulfilment === "delivery" ? order.address ?? "—" : t(lang, "checkout.pickup")}
          </p>
          {order.notes && (
            <p className="mt-2 text-zinc-600 dark:text-zinc-400">
              {t(lang, "order.notes")}: {order.notes}
            </p>
          )}
        </div>
      </section>

      <section className="mt-6 rounded-xl border border-zinc-200 p-5 dark:border-zinc-800">
        <h2 className="font-semibold">{t(lang, "track.timeline")}</h2>
        <ul className="mt-3 space-y-3">
          {order.events.map((event) => (
            <li key={event.id} className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
              <span>
                <span className="font-medium">
                  {STATUS_META[event.status as OrderStatus]?.[lang] ?? event.status}
                </span>
                {event.note && <span className="text-zinc-600 dark:text-zinc-400"> — {event.note}</span>}
              </span>
              <span className="text-xs text-zinc-500">
                {new Date(event.createdAt).toLocaleString()}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/track"
          className="rounded-lg border border-zinc-300 px-4 py-3 text-center text-sm font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900"
        >
          {t(lang, "order.trackYourOrder")}
        </Link>
        <Link
          href="/#products"
          className="rounded-lg px-4 py-3 text-center text-sm font-medium text-zinc-600 hover:underline dark:text-zinc-400"
        >
          {t(lang, "common.continueShopping")}
        </Link>
      </div>
    </div>
  );
}

function FileLink({ value, label }: { value: string | null; label: string }) {
  const href = artworkAccessUrl(value) ?? safeFileUrl(value);
  if (!href) return value ? <span className="text-zinc-500">{label}</span> : null;
  return (
    <a href={href} target="_blank" rel="noreferrer" className="text-blue-700 hover:underline dark:text-blue-400">
      {label}
    </a>
  );
}

function AccessPrompt() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-2xl font-semibold">Order not found</h1>
      <p className="mt-3 text-zinc-600 dark:text-zinc-400">
        Check your order number and the phone number used for the order. Your order number looks like
        PP-0001.
      </p>
      <Link
        href="/track"
        className="mt-6 inline-block rounded-lg bg-zinc-900 px-5 py-3 text-sm font-semibold text-white dark:bg-white dark:text-zinc-900"
      >
        Track your order
      </Link>
    </div>
  );
}