"use client";

import Link from "next/link";
import { useCart } from "./cart-provider";
import { formatMWK } from "@/lib/money";
import { t, type Lang } from "@/lib/i18n";

export function CartView({ lang }: { lang: Lang }) {
  const { items, removeItem, setQuantity, clear, subtotal, ready } = useCart();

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
        {t(lang, "cart.title")}
      </h1>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card shadow-sm dark:divide-navy-800 dark:border-navy-800 dark:bg-navy-900">
          {items.map((item) => (
            <div key={item.key} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <Link href={`/products/${item.slug}`} className="font-medium text-ink hover:underline dark:text-navy-100">
                  {item.productName}
                </Link>
                <p className="mt-1 text-sm text-muted dark:text-navy-100/70">{item.optionsLabel}</p>
                {(item.artwork || item.design) && (
                  <p className="mt-1 text-xs text-muted dark:text-navy-100/60">
                    {item.artwork ? `File: ${item.artwork.name}` : "Custom design attached"}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3 sm:shrink-0">
                <label className="flex items-center gap-1 text-sm">
                  <span className="sr-only">Quantity for {item.productName}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity(item.key, item.quantity - 1)}
                    className="grid h-9 w-9 place-items-center rounded-sm border border-line text-ink transition hover:bg-surface-muted dark:border-navy-700 dark:text-navy-100 dark:hover:bg-navy-800"
                    aria-label={`Decrease quantity for ${item.productName}`}
                  >
                    −
                  </button>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={20}
                    value={item.quantity}
                    onChange={(event) => setQuantity(item.key, Number(event.target.value))}
                    className="h-9 w-14 rounded-sm border border-line text-center text-ink dark:border-navy-700 dark:bg-navy-950 dark:text-navy-100"
                  />
                  <button
                    type="button"
                    onClick={() => setQuantity(item.key, item.quantity + 1)}
                    className="grid h-9 w-9 place-items-center rounded-sm border border-line text-ink transition hover:bg-surface-muted dark:border-navy-700 dark:text-navy-100 dark:hover:bg-navy-800"
                    aria-label={`Increase quantity for ${item.productName}`}
                  >
                    +
                  </button>
                </label>
                <span className="w-24 text-right font-semibold text-ink dark:text-navy-100">
                  {formatMWK(item.lineTotal)}
                </span>
                <button
                  type="button"
                  onClick={() => removeItem(item.key)}
                  className="text-sm text-red-600 hover:underline"
                  aria-label={`Remove ${item.productName} from basket`}
                >
                  {t(lang, "common.remove")}
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="h-fit rounded-2xl border border-line bg-card p-5 shadow-sm dark:border-navy-800 dark:bg-navy-900">
          <h2 className="font-semibold text-navy-900 dark:text-white">{t(lang, "common.subtotal")}</h2>
          <p className="mt-2 text-xl font-semibold text-navy-900 dark:text-white">{formatMWK(subtotal)}</p>
          <div className="mt-3 flex justify-between text-sm text-muted dark:text-navy-100/70">
            <span>{t(lang, "common.deliveryFee")}</span>
            <span className="font-medium text-ink dark:text-navy-100">{t(lang, "common.free")}</span>
          </div>
          <div className="mt-3 flex justify-between border-t border-line pt-3 font-semibold text-navy-900 dark:border-navy-800 dark:text-white">
            <span>{t(lang, "common.total")}</span>
            <span>{formatMWK(subtotal)}</span>
          </div>
          <Link
            href="/checkout"
            className="mt-5 block rounded-sm bg-navy-900 px-4 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-navy-800 dark:bg-white dark:text-navy-900"
          >
            {t(lang, "cart.checkout")}
          </Link>
          <button
            type="button"
            onClick={clear}
            className="mt-2 w-full rounded-xl px-4 py-2 text-sm text-muted transition hover:bg-navy-50 dark:text-navy-100/70 dark:hover:bg-navy-800"
          >
            Clear basket
          </button>
        </aside>
      </div>
    </div>
  );
}