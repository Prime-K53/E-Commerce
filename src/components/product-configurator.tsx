"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DesignTool } from "./design-tool";
import { useCart } from "./cart-provider";
import {
  optionsSummary,
  priceFor,
  resolveSelection,
  type ProductWithOptions,
  type Selection,
} from "@/lib/pricing";
import { formatMWK } from "@/lib/money";
import { t, type Lang } from "@/lib/i18n";

type Artwork = { path: string; name: string } | null;
type Design = { json: string; preview: string } | null;

export function ProductConfigurator({
  product,
  lang,
}: {
  product: ProductWithOptions;
  lang: Lang;
}) {
  const { addItem } = useCart();
  const router = useRouter();

  const [selection, setSelection] = useState<Selection>(() => {
    const initial: Selection = {};
    for (const group of product.optionGroups) {
      const value = group.values.find((v) => v.isDefault) ?? group.values[0];
      if (value) initial[group.id] = value.id;
    }
    return initial;
  });
  const [jobs, setJobs] = useState(1);
  const [mode, setMode] = useState<"design" | "upload">("design");
  const [artwork, setArtwork] = useState<Artwork>(null);
  const [design, setDesign] = useState<Design>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);

  const resolved = resolveSelection(product, selection);
  const unitPrice = resolved ? priceFor(product, selection) : 0;
  const total = unitPrice * jobs;
  const label = optionsSummary(product, selection, lang);
  const name = lang === "ny" ? product.nameNy : product.nameEn;
  const description = lang === "ny" ? product.descNy : product.descEn;
  const initials = name.slice(0, 2).toUpperCase();

  const choose = (groupId: string, valueId: string) => {
    setSelection((current) => ({ ...current, [groupId]: valueId }));
    setAdded(false);
  };

  const handleFile = async (file: File) => {
    setUploading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("kind", "artwork");
      const response = await fetch("/api/upload", { method: "POST", body: form });
      const data = (await response.json()) as { path?: string; name?: string; error?: string };
      if (!response.ok || !data.path) throw new Error(data.error ?? "Upload failed");
      setArtwork({ path: data.path, name: data.name ?? file.name });
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const addToBasket = () => {
    if (!resolved) {
      setError("Please choose all required options.");
      return;
    }
    setError("");
    addItem({
      productId: product.id,
      slug: product.slug,
      productName: lang === "ny" ? product.nameNy : product.nameEn,
      options: selection,
      quantity: jobs,
      unitPrice,
      lineTotal: unitPrice * jobs,
      optionsLabel: label,
      artwork,
      design,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 4000);
    router.push("/cart");
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-start">
      <div>
        <div className="flex gap-4">
          <div className="grid h-20 w-20 shrink-0 place-items-center rounded-xl bg-verdigris-soft text-xl font-bold text-verdigris dark:bg-navy-800 dark:text-blue-300">
            {initials}
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight text-navy-900 sm:text-3xl dark:text-white">
              {name}
            </h1>
            <p className="mt-1 text-sm leading-relaxed text-muted dark:text-navy-100/70">
              {description}
            </p>
            <p className="mt-2 text-sm font-semibold text-navy-900 dark:text-white">
              {t(lang, "product.from")} {formatMWK(product.basePrice)}
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-line bg-card p-4 shadow-sm dark:border-navy-800 dark:bg-navy-900">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setMode("design")}
              className={`rounded-sm px-3 py-2 text-sm font-medium transition ${
                mode === "design"
                  ? "bg-navy-900 text-white dark:bg-white dark:text-navy-900"
                  : "border border-line bg-white text-ink hover:bg-surface-muted dark:border-navy-700 dark:bg-navy-900 dark:text-navy-100 dark:hover:bg-navy-800"
              }`}
            >
              {t(lang, "product.designOnline")}
            </button>
            <button
              type="button"
              onClick={() => setMode("upload")}
              className={`rounded-sm px-3 py-2 text-sm font-medium transition ${
                mode === "upload"
                  ? "bg-navy-900 text-white dark:bg-white dark:text-navy-900"
                  : "border border-line bg-white text-ink hover:bg-surface-muted dark:border-navy-700 dark:bg-navy-900 dark:text-navy-100 dark:hover:bg-navy-800"
              }`}
            >
              {t(lang, "product.uploadArtwork")}
            </button>
          </div>

          {mode === "design" ? (
            <div className="mt-4">
              <DesignTool
                widthMm={product.canvasWidthMm ?? 90}
                heightMm={product.canvasHeightMm ?? 50}
                onSave={(json, preview) => setDesign({ json, preview })}
              />
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-sm border border-dashed border-line bg-white p-6 text-center text-sm text-ink-muted transition-colors hover:border-verdigris hover:bg-verdigris-soft dark:border-navy-700 dark:bg-navy-950 dark:text-navy-100/70 dark:hover:border-verdigris dark:hover:bg-navy-800">
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.ai,.psd"
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (file) void handleFile(file);
                  }}
                />
                {uploading ? "Uploading…" : t(lang, "product.uploadHint")}
              </label>
              {artwork && (
                <div className="flex items-center justify-between gap-3 rounded-sm bg-surface-muted p-3 text-sm dark:bg-navy-800">
                  <span className="truncate text-ink dark:text-navy-100">{artwork.name}</span>
                  <button
                    type="button"
                    onClick={() => setArtwork(null)}
                    className="text-red-600 hover:underline"
                  >
                    {t(lang, "common.remove")}
                  </button>
                </div>
              )}
            </div>
          )}

          {design && (
            <div className="mt-4">
              <p className="mb-2 text-sm font-medium">Design preview</p>
              <img
                src={design.preview}
                alt="Design preview"
                className="max-h-64 rounded-xl border border-line dark:border-navy-800"
              />
            </div>
          )}
        </div>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-6">
        <div className="rounded-2xl border border-line bg-card p-4 shadow-sm dark:border-navy-800 dark:bg-navy-900">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-muted dark:text-navy-100/60">{t(lang, "common.total")}</p>
              <p className="text-xl font-semibold text-navy-900 dark:text-white">{formatMWK(total)}</p>
              <p className="mt-1 line-clamp-2 text-xs text-muted dark:text-navy-100/70">
                {label || "No extra options"}
              </p>
            </div>
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-navy-50 text-sm font-bold text-navy-900 dark:bg-navy-800 dark:text-navy-100">
              {initials}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-card p-5 shadow-sm dark:border-navy-800 dark:bg-navy-900">
          <h2 className="text-sm font-semibold text-navy-900 dark:text-white">
            {t(lang, "product.chooseOptions")}
          </h2>

          <div className="mt-3 space-y-4">
            {product.optionGroups.map((group) => (
              <fieldset key={group.id} className="space-y-2">
                <legend className="text-sm font-medium text-ink dark:text-navy-100">
                  {lang === "ny" ? group.nameNy : group.nameEn}
                  {group.required && <span className="text-red-600"> *</span>}
                </legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {group.values.map((value) => {
                    const delta = value.priceDelta;
                    return (
                      <label key={value.id} className="block cursor-pointer">
                        <input
                          type="radio"
                          name={`option-${group.id}`}
                          value={value.id}
                          checked={selection[group.id] === value.id}
                          onChange={() => choose(group.id, value.id)}
                          className="peer sr-only"
                        />
                        <span className="flex items-center justify-between gap-2 rounded-sm border border-line bg-white px-3 py-2 text-sm text-ink transition-colors hover:bg-surface-muted peer-checked:border-navy-900 peer-checked:bg-navy-900 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-verdigris peer-focus-visible:ring-offset-2 dark:border-navy-700 dark:bg-navy-950 dark:text-navy-100 dark:hover:bg-navy-800 dark:peer-checked:border-white dark:peer-checked:bg-white dark:peer-checked:text-navy-900">
                          <span className="min-w-0">
                            {lang === "ny" ? value.labelNy : value.labelEn}
                          </span>
                          <span className="shrink-0 text-xs opacity-80">
                            {delta > 0
                              ? `+${formatMWK(delta)}`
                              : delta < 0
                                ? formatMWK(delta)
                                : t(lang, "product.included")}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>

          <label className="mt-4 block">
            <span className="text-sm font-medium text-ink dark:text-navy-100">
              Jobs ({t(lang, "product.price")} includes copies)
            </span>
            <input
              type="number"
              min={1}
              max={20}
              value={jobs}
              onChange={(event) => setJobs(Math.max(1, Math.min(20, Number(event.target.value) || 1)))}
              className="mt-1 h-11 w-full rounded-sm border border-line bg-white px-3.5 text-sm text-ink shadow-sm focus:border-verdigris focus:outline-none focus:ring-4 focus:ring-verdigris/10 dark:border-navy-700 dark:bg-navy-950 dark:text-navy-100"
            />
          </label>

          {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}

          <button
            type="button"
            onClick={addToBasket}
            className="mt-4 w-full rounded-sm bg-navy-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-800 dark:bg-white dark:text-navy-900 dark:hover:bg-navy-100"
          >
            {t(lang, "product.addToCart")} — {formatMWK(total)}
          </button>

          {added && (
            <div role="status" aria-live="polite" className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-800 dark:bg-green-950 dark:text-green-300">
              Added to your basket.{" "}
              <Link href="/cart" className="font-medium underline">
                View basket
              </Link>
            </div>
          )}

          <p className="mt-3 text-xs text-muted dark:text-navy-100/60">
            Prices are in Malawi Kwacha (MK). You will confirm payment on WhatsApp after checkout.
          </p>
        </div>
      </aside>
    </div>
  );
}