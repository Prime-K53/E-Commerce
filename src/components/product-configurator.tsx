"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Minus, Plus, ShoppingBag, Upload } from "lucide-react";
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

function StepHeading({
  step,
  title,
  hint,
}: {
  step: number;
  title: string;
  hint?: string;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-navy-900 font-mono text-[11px] font-semibold tabular-nums text-white">
        {step}
      </span>
      <div className="min-w-0">
        <h2 className="text-[14.5px] font-semibold leading-tight text-navy-900">{title}</h2>
        {hint && <p className="mt-0.5 text-[11.5px] leading-snug text-ink-muted">{hint}</p>}
      </div>
    </div>
  );
}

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
  const minQty = Math.max(1, product.minOrderQty ?? 1);
  const maxQty = 20;

  const choose = (groupId: string, valueId: string) => {
    setSelection((current) => ({ ...current, [groupId]: valueId }));
    setAdded(false);
  };

  const setQuantity = (next: number) => {
    const clamped = Math.max(minQty, Math.min(maxQty, Math.floor(next) || minQty));
    setJobs(clamped);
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

  const priceSummary = (
    <div>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] text-ink-muted">{t(lang, "common.total")}</p>
          <p
            className="font-mono text-[22px] font-semibold tabular-nums leading-tight text-navy-900"
            aria-live="polite"
          >
            {formatMWK(total)}
          </p>
          <p className="mt-0.5 text-[11.5px] text-ink-muted">
            {jobs} × {formatMWK(unitPrice)}
          </p>
        </div>
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-navy-50 font-display text-[14px] font-bold text-navy-900">
          {initials}
        </span>
      </div>
      <p className="mt-2 line-clamp-2 text-[11.5px] leading-snug text-ink-muted">
        {label || (lang === "ny" ? "Palibe zosankha zowonjezera" : "No extra options")}
      </p>
    </div>
  );

  return (
    <div className="pp-screen pb-28 lg:pb-0">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-start lg:gap-8">
        <div className="min-w-0">
          {/* Product hero */}
          <div className="flex items-start gap-3.5">
            <div className="relative h-[88px] w-[88px] shrink-0 overflow-hidden rounded-xl border border-line bg-gradient-to-br from-[#ECEEEB] via-[#F1F2F0] to-[#DCE2E7]">
              {product.image ? (
                <img
                  src={product.image}
                  alt={name}
                  className="h-full w-full object-cover"
                  decoding="async"
                />
              ) : (
                <>
                  <div aria-hidden="true" className="pp-grid absolute inset-0" />
                  <span className="absolute inset-0 grid place-items-center font-display text-[24px] font-bold text-navy-900">
                    {initials}
                  </span>
                </>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-[22px] font-semibold leading-[1.12] tracking-tight text-navy-900 sm:text-[28px]">
                {name}
              </h1>
              <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted">{description}</p>
              <p className="mt-1.5 text-[12px] text-ink-muted">
                {t(lang, "product.from")}{" "}
                <span className="font-mono font-semibold tabular-nums text-navy-900">
                  {formatMWK(product.basePrice)}
                </span>
              </p>
            </div>
          </div>

          {/* Step 1: options */}
          <section
            aria-labelledby="step-options"
            className="mt-5 rounded-xl border border-line bg-card p-4 shadow-sm lg:p-5"
          >
            <div id="step-options">
              <StepHeading
                step={1}
                title={t(lang, "product.chooseOptions")}
                hint={
                  lang === "ny"
                    ? "Sankhani mtundu, pepala ndi zomaliza."
                    : "Size, paper, finishing and other options. The price updates as you choose."
                }
              />
            </div>

            <div className="mt-4 space-y-4">
              {product.optionGroups.map((group) => (
                <fieldset key={group.id}>
                  <legend className="text-[12.5px] font-semibold text-ink">
                    {lang === "ny" ? group.nameNy : group.nameEn}
                    {group.required && (
                      <span className="text-crimson" aria-label={t(lang, "common.required")}>
                        {" "}
                        *
                      </span>
                    )}
                  </legend>
                  <div className="mt-2 grid grid-cols-1 gap-2 min-[440px]:grid-cols-2">
                    {group.values.map((value) => {
                      const delta = value.priceDelta;
                      const checked = selection[group.id] === value.id;
                      return (
                        <label key={value.id} className="block cursor-pointer">
                          <input
                            type="radio"
                            name={`option-${group.id}`}
                            value={value.id}
                            checked={checked}
                            onChange={() => choose(group.id, value.id)}
                            className="peer sr-only"
                          />
                          <span className="flex min-h-12 items-center justify-between gap-2 rounded-lg border border-line bg-white px-3 py-2.5 text-[13px] text-ink transition-colors peer-checked:border-navy-900 peer-checked:bg-navy-900 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-verdigris peer-focus-visible:ring-offset-2">
                            <span className="flex min-w-0 flex-1 items-center gap-1.5">
                              <span
                                aria-hidden="true"
                                className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border ${
                                  checked ? "border-white bg-verdigris" : "border-line-strong bg-white"
                                }`}
                              >
                                {checked && <Check className="h-2.5 w-2.5 text-white" />}
                              </span>
                              <span className="min-w-0 break-words leading-snug">
                                {lang === "ny" ? value.labelNy : value.labelEn}
                              </span>
                            </span>
                            <span className="shrink-0 whitespace-nowrap rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[10.5px] tabular-nums opacity-90 peer-checked:bg-white/15">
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
          </section>

          {/* Step 2: artwork */}
          <section
            aria-labelledby="step-artwork"
            className="mt-4 rounded-xl border border-line bg-card p-4 shadow-sm lg:p-5"
          >
            <div id="step-artwork">
              <StepHeading
                step={2}
                title={lang === "ny" ? "Onjezani fayilo kapena pangani" : "Add your artwork"}
                hint={
                  lang === "ny"
                    ? "Pangani pa intaneti kapena ikani fayilo yanu ya kuprinta."
                    : "Design online in the browser or upload a print-ready file."
                }
              />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-1 rounded-lg bg-surface-muted p-1" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mode === "design"}
                onClick={() => setMode("design")}
                className={`min-h-11 rounded-md px-3 text-[12.5px] font-semibold transition-colors ${
                  mode === "design"
                    ? "bg-navy-900 text-white shadow-sm"
                    : "text-ink-muted hover:text-navy-900"
                }`}
              >
                {t(lang, "product.designOnline")}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "upload"}
                onClick={() => setMode("upload")}
                className={`min-h-11 rounded-md px-3 text-[12.5px] font-semibold transition-colors ${
                  mode === "upload"
                    ? "bg-navy-900 text-white shadow-sm"
                    : "text-ink-muted hover:text-navy-900"
                }`}
              >
                {t(lang, "product.uploadArtwork")}
              </button>
            </div>

            {mode === "design" ? (
              <div className="mt-3">
                <DesignTool
                  widthMm={product.canvasWidthMm ?? 90}
                  heightMm={product.canvasHeightMm ?? 50}
                  onSave={(json, preview) => setDesign({ json, preview })}
                />
              </div>
            ) : (
              <div className="mt-3 space-y-3">
                <label className="flex min-h-[112px] cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-line-strong bg-white p-5 text-center text-[12.5px] text-ink-muted transition-colors hover:border-verdigris hover:bg-verdigris-soft">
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
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-verdigris-soft text-verdigris">
                    <Upload className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-medium">
                    {uploading ? "Uploading…" : t(lang, "product.uploadHint")}
                  </span>
                  <span className="text-[11px] text-ink-subtle">Tap to choose a file</span>
                </label>
                {artwork && (
                  <div className="flex min-h-12 items-center justify-between gap-3 rounded-lg bg-verdigris-soft px-3 py-2 text-[12.5px]">
                    <span className="flex min-w-0 items-center gap-2 text-ink">
                      <Check className="h-4 w-4 shrink-0 text-verdigris" aria-hidden="true" />
                      <span className="truncate">{artwork.name}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setArtwork(null)}
                      className="min-h-10 shrink-0 px-2 text-[12px] font-semibold text-crimson hover:underline"
                    >
                      {t(lang, "common.remove")}
                    </button>
                  </div>
                )}
              </div>
            )}

            {design && (
              <div className="mt-3">
                <p className="mb-1.5 text-[12px] font-medium text-ink">Design preview</p>
                <img
                  src={design.preview}
                  alt="Design preview"
                  className="max-h-64 rounded-lg border border-line"
                />
              </div>
            )}
          </section>

          {/* Desktop price + add */}
          <div className="mt-5 hidden rounded-xl border border-line bg-card p-5 shadow-sm lg:block">
            {priceSummary}
            {error && (
              <p role="alert" className="mt-3 rounded-lg bg-crimson-soft p-3 text-[12.5px] text-crimson">
                {error}
              </p>
            )}
            <button type="button" onClick={addToBasket} className="pp-btn-primary mt-4 w-full">
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              {t(lang, "product.addToCart")} — {formatMWK(total)}
            </button>
            {added && (
              <div
                role="status"
                aria-live="polite"
                className="mt-3 rounded-lg bg-verdigris-soft p-3 text-[12.5px] text-verdigris"
              >
                Added to your basket.{" "}
                <Link href="/cart" className="font-semibold underline">
                  View basket
                </Link>
              </div>
            )}
            <p className="mt-3 text-[11.5px] leading-relaxed text-ink-muted">
              Prices are in Malawi Kwacha (MK). You will confirm payment on WhatsApp after checkout.
            </p>
          </div>
        </div>

        <aside className="min-w-0 space-y-4 lg:sticky lg:top-6">
          {/* Step 3: quantity */}
          <section
            aria-labelledby="step-quantity"
            className="rounded-xl border border-line bg-card p-4 shadow-sm lg:p-5"
          >
            <div id="step-quantity">
              <StepHeading
                step={3}
                title={lang === "ny" ? "Chiwerengero" : "Quantity"}
                hint={
                  lang === "ny"
                    ? `Mtengo umaphatikizapo makope. Zosachepera ${minQty}.`
                    : `Price includes copies. Minimum ${minQty}, maximum ${maxQty}.`
                }
              />
            </div>
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setQuantity(jobs - 1)}
                disabled={jobs <= minQty}
                aria-label="Decrease quantity"
                className="grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-line bg-white text-navy-900 disabled:opacity-40"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <label className="min-w-0 flex-1">
                <span className="sr-only">Quantity</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={minQty}
                  max={maxQty}
                  value={jobs}
                  onChange={(event) => setQuantity(Number(event.target.value))}
                  className="h-12 w-full rounded-lg border border-line bg-white text-center font-mono text-[16px] font-semibold tabular-nums text-ink focus:border-verdigris focus:outline-none"
                />
              </label>
              <button
                type="button"
                onClick={() => setQuantity(jobs + 1)}
                disabled={jobs >= maxQty}
                aria-label="Increase quantity"
                className="grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-line bg-white text-navy-900 disabled:opacity-40"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-2 text-right text-[11.5px] text-ink-muted">
              {formatMWK(unitPrice)} {lang === "ny" ? "pa chinthu" : "each"}
            </p>
          </section>

          {/* Mobile summary card (price details, without duplicate add button) */}
          <div className="hidden" />
        </aside>
      </div>

      {/* Mobile fixed action bar above the bottom navigation */}
      <div className="pp-sticky-above-nav fixed inset-x-0 z-30 border-t border-line bg-white/97 px-4 py-2.5 shadow-[0_-4px_16px_rgba(16,42,67,0.10)] backdrop-blur lg:hidden">
        <div className="mx-auto max-w-lg">
          {error && (
            <p
              role="alert"
              className="mb-2 rounded-lg bg-crimson-soft px-3 py-2 text-[12px] text-crimson"
            >
              {error}
            </p>
          )}
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-[10.5px] leading-none text-ink-muted">
                {jobs} × {formatMWK(unitPrice)}
              </p>
              <p
                className="mt-1 truncate font-mono text-[17px] font-semibold leading-none tabular-nums text-navy-900"
                aria-live="polite"
              >
                {formatMWK(total)}
              </p>
            </div>
            <button
              type="button"
              onClick={addToBasket}
              className="pp-btn-primary min-w-0 flex-1 !px-3"
            >
              <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{t(lang, "product.addToCart")}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
