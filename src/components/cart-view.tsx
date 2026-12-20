"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "./cart-provider";
import { formatMWK } from "@/lib/money";
import { t, type Lang } from "@/lib/i18n";

export function CartView({ lang }: { lang: Lang }) {
  const { items, removeItem, setQuantity, clear, subtotal, ready } = useCart();

  if (!ready) {
    return <p className="py-16 text-center text-ink-muted">{t(lang, "common.loading")}</p>;
  }

  if (items.length === 0) {
    return (
      <div className="pp-screen mx-auto flex min-h-[62vh] w-full max-w-md flex-col items-center justify-center px-6 py-12 text-center">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-verdigris-soft text-verdigris">
          <ShoppingBag className="h-7 w-7" aria-hidden="true" />
        </span>
        <h1 className="mt-4 font-display text-[22px] font-semibold tracking-tight text-navy-900">
          {t(lang, "cart.empty")}
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">
          {lang === "ny"
            ? "Onjezani katundu kuti mubwerere kuno kulipira."
            : "Add a product to your basket and it will stay here on this device."}
        </p>
        <Link href="/shop" className="pp-btn-primary mt-5 w-full">
          {t(lang, "common.continueShopping")}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div className="pp-screen mx-auto w-full max-w-5xl px-4 pb-28 pt-4 sm:px-6 lg:py-10 lg:pb-10">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-verdigris">
            Prime Printing
          </p>
          <h1 className="mt-0.5 font-display text-[24px] font-semibold tracking-tight text-navy-900 sm:text-[30px]">
            {t(lang, "cart.title")}
          </h1>
          <p className="text-[12px] text-ink-muted">
            {items.length} {items.length === 1 ? "item" : "items"} · {t(lang, "common.deliveryFee")}{" "}
            {t(lang, "common.free")}
          </p>
        </div>
        <button
          type="button"
          onClick={clear}
          className="min-h-10 shrink-0 rounded-lg px-2 text-[12px] font-medium text-ink-muted hover:bg-surface-muted hover:text-crimson"
        >
          Clear basket
        </button>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-8">
        <ul className="space-y-3">
          {items.map((item) => (
            <li
              key={item.key}
              className="rounded-xl border border-line bg-card p-3 shadow-sm sm:p-4"
            >
              <div className="flex items-start gap-3">
                <Link
                  href={`/products/${item.slug}`}
                  className="relative grid h-[68px] w-[68px] shrink-0 place-items-center overflow-hidden rounded-lg bg-gradient-to-br from-[#ECEEEB] via-[#F1F2F0] to-[#DCE2E7]"
                  aria-label={item.productName}
                >
                  {item.design?.preview ? (
                    <img
                      src={item.design.preview}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="font-display text-[20px] font-bold text-navy-900">
                      {item.productName.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </Link>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/products/${item.slug}`}
                      className="line-clamp-2 text-[14px] font-semibold leading-tight text-navy-900 hover:text-verdigris"
                    >
                      {item.productName}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      aria-label={`Remove ${item.productName} from basket`}
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-crimson-soft hover:text-crimson"
                    >
                      <Trash2 className="h-[17px] w-[17px]" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-snug text-ink-muted">
                    {item.optionsLabel}
                  </p>
                  {(item.artwork || item.design) && (
                    <p className="mt-1 truncate text-[11px] text-ink-subtle">
                      {item.artwork ? `File: ${item.artwork.name}` : "Custom design attached"}
                    </p>
                  )}

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setQuantity(item.key, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-white text-navy-900 disabled:opacity-40"
                        aria-label={`Decrease quantity for ${item.productName}`}
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <label>
                        <span className="sr-only">Quantity for {item.productName}</span>
                        <input
                          type="number"
                          inputMode="numeric"
                          min={1}
                          max={20}
                          value={item.quantity}
                          onChange={(event) => setQuantity(item.key, Number(event.target.value))}
                          className="h-10 w-12 rounded-lg border border-line bg-white text-center font-mono text-[13px] font-semibold tabular-nums text-ink focus:border-verdigris focus:outline-none"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setQuantity(item.key, item.quantity + 1)}
                        disabled={item.quantity >= 20}
                        className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-white text-navy-900 disabled:opacity-40"
                        aria-label={`Increase quantity for ${item.productName}`}
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-[14px] font-semibold tabular-nums text-navy-900">
                        {formatMWK(item.lineTotal)}
                      </p>
                      <p className="font-mono text-[10.5px] tabular-nums text-ink-subtle">
                        {formatMWK(item.unitPrice)} each
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="h-fit rounded-xl border border-line bg-card p-4 shadow-sm lg:sticky lg:top-6 lg:p-5">
          <h2 className="text-[14px] font-semibold text-navy-900">Order summary</h2>
          <dl className="mt-3 space-y-2 text-[13px]">
            <div className="flex justify-between text-ink-muted">
              <dt>{t(lang, "common.subtotal")}</dt>
              <dd className="font-mono font-medium tabular-nums text-ink">{formatMWK(subtotal)}</dd>
            </div>
            <div className="flex justify-between text-ink-muted">
              <dt>{t(lang, "common.deliveryFee")}</dt>
              <dd className="font-medium text-verdigris">{t(lang, "common.free")}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-2.5 text-[15px] font-semibold text-navy-900">
              <dt>{t(lang, "common.total")}</dt>
              <dd className="font-mono tabular-nums">{formatMWK(subtotal)}</dd>
            </div>
          </dl>
          <div className="mt-4 hidden lg:block">
            <Link href="/checkout" className="pp-btn-primary w-full">
              {t(lang, "cart.checkout")}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <p className="mt-3 hidden text-[11.5px] leading-relaxed text-ink-muted lg:block">
            Delivery is free within Dedza town. Payment is confirmed before printing starts.
          </p>
        </aside>
      </div>

      {/* Mobile fixed checkout bar above bottom navigation */}
      <div className="pp-sticky-above-nav fixed inset-x-0 z-30 border-t border-line bg-white/97 px-4 py-2.5 shadow-[0_-4px_16px_rgba(16,42,67,0.10)] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-3">
          <div className="min-w-0">
            <p className="text-[10.5px] leading-none text-ink-muted">{t(lang, "common.total")}</p>
            <p className="mt-1 truncate font-mono text-[18px] font-semibold leading-none tabular-nums text-navy-900">
              {formatMWK(subtotal)}
            </p>
          </div>
          <Link href="/checkout" className="pp-btn-primary min-w-0 flex-1 !px-3">
            <span className="truncate">{t(lang, "cart.checkout")}</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
