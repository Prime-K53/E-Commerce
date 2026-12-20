"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Building2,
  Check,
  ShoppingBag,
  Smartphone,
  Truck,
  Wallet,
} from "lucide-react";
import { useCart } from "./cart-provider";
import { formatMWK } from "@/lib/money";
import { t, type Lang } from "@/lib/i18n";

function newIdempotencyKey(): string {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

const STEPS = [
  { id: "details", label: "Details" },
  { id: "fulfilment", label: "Delivery" },
  { id: "payment", label: "Payment" },
  { id: "review", label: "Review" },
] as const;

const PAYMENT_OPTIONS = [
  {
    value: "airtel_money",
    labelKey: "payment.airtel",
    hint: "Mobile money",
    Icon: Smartphone,
  },
  {
    value: "mpamba",
    labelKey: "payment.mpamba",
    hint: "Mobile money",
    Icon: Wallet,
  },
  {
    value: "bank_transfer",
    labelKey: "payment.bank",
    hint: "Bank deposit or transfer",
    Icon: Building2,
  },
  {
    value: "cash",
    labelKey: "payment.cash",
    hint: "Pay when you collect",
    Icon: Banknote,
  },
] as const;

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
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const didMount = useRef(false);

  const cartSignature = items.map((item) => `${item.key}:${item.quantity}`).join(";");
  const [idempotencyKey, setIdempotencyKey] = useState(() => newIdempotencyKey());
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- regenerate key when cart changes
    setIdempotencyKey(newIdempotencyKey());
  }, [cartSignature]);

  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [step]);

  const deliveryCharge =
    form.fulfilment === "delivery" &&
    deliveryFee > 0 &&
    !(freeAbove > 0 && subtotal >= freeAbove)
      ? deliveryFee
      : 0;
  const total = subtotal + deliveryCharge;

  const update = (key: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const validateStep = (index: number): boolean => {
    if (index === 0) {
      if (form.name.trim().length < 2) {
        setError("Please enter your full name.");
        return false;
      }
      if (form.phone.trim().length < 7) {
        setError("Please enter a valid Malawi phone number.");
        return false;
      }
    }
    if (index === 1 && form.fulfilment === "delivery" && form.address.trim().length < 5) {
      setError("Please enter your delivery address.");
      return false;
    }
    setError("");
    return true;
  };

  const goNext = () => {
    if (!validateStep(step)) return;
    setStep((current) => Math.min(STEPS.length - 1, current + 1));
  };

  const goBack = () => {
    setError("");
    setStep((current) => Math.max(0, current - 1));
  };

  const goToStep = (index: number) => {
    if (index <= step) {
      setError("");
      setStep(index);
    }
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    if (step < STEPS.length - 1) {
      goNext();
      return;
    }
    setError("");

    if (form.name.trim().length < 2) return setError("Please enter your full name.");
    if (form.phone.trim().length < 7) return setError("Please enter a valid Malawi phone number.");
    if (form.fulfilment === "delivery" && form.address.trim().length < 5) {
      return setError("Please enter your delivery address.");
    }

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
        <Link href="/shop" className="pp-btn-primary mt-5 w-full">
          {t(lang, "common.continueShopping")}
        </Link>
      </div>
    );
  }

  const selectedPayment = PAYMENT_OPTIONS.find((option) => option.value === form.paymentMethod);
  const stepTitle = t(lang, "checkout.title");
  const isLast = step === STEPS.length - 1;

  return (
    <div className="pp-screen mx-auto w-full max-w-5xl px-4 pb-28 pt-4 sm:px-6 lg:py-10 lg:pb-10">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-verdigris">
            Prime Printing
          </p>
          <h1 className="mt-0.5 font-display text-[24px] font-semibold tracking-tight text-navy-900 sm:text-[30px]">
            {stepTitle}
          </h1>
        </div>
        <p className="shrink-0 font-mono text-[13px] font-semibold tabular-nums text-navy-900">
          {formatMWK(total)}
        </p>
      </div>

      {/* Step progress */}
      <ol className="mt-3 flex items-center gap-1" aria-label="Checkout steps">
        {STEPS.map((item, index) => {
          const done = index < step;
          const current = index === step;
          return (
            <li key={item.id} className="min-w-0 flex-1">
              <button
                type="button"
                onClick={() => goToStep(index)}
                disabled={index > step}
                aria-current={current ? "step" : undefined}
                className="block w-full text-left disabled:cursor-default"
              >
                <span
                  className={`block h-1 rounded-full ${
                    done || current ? "bg-navy-900" : "bg-line"
                  } ${current ? "bg-verdigris" : ""}`}
                />
                <span
                  className={`mt-1.5 flex items-center gap-1 text-[10.5px] font-semibold leading-none ${
                    current ? "text-navy-900" : done ? "text-verdigris" : "text-ink-subtle"
                  }`}
                >
                  {done && <Check className="h-3 w-3 shrink-0" aria-hidden="true" />}
                  <span className="truncate">
                    {index + 1}. {item.label}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <form onSubmit={submit} noValidate className="mt-4">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-8">
          <div className="min-w-0">
            {error && step !== 3 && (
              <p
                role="alert"
                className="mb-3 rounded-lg bg-crimson-soft p-3 text-[12.5px] text-crimson"
              >
                {error}
              </p>
            )}

            {/* Step 1: details */}
            {step === 0 && (
              <section className="rounded-xl border border-line bg-card p-4 shadow-sm sm:p-5">
                <h2 ref={headingRef} tabIndex={-1} className="text-[15px] font-semibold text-navy-900 focus:outline-none">
                  Your details
                </h2>
                <p className="mt-0.5 text-[12px] text-ink-muted">
                  We only use these details to confirm and deliver this order. No account is needed.
                </p>
                <div className="mt-4 space-y-3.5">
                  <label className="block">
                    <span className="text-[12.5px] font-medium text-ink">
                      {t(lang, "checkout.name")} <span className="text-crimson">*</span>
                    </span>
                    <input
                      required
                      value={form.name}
                      onChange={(event) => update("name", event.target.value)}
                      className="pp-field mt-1"
                      autoComplete="name"
                      autoFocus
                    />
                  </label>
                  <label className="block">
                    <span className="text-[12.5px] font-medium text-ink">
                      {t(lang, "checkout.phone")} <span className="text-crimson">*</span>
                    </span>
                    <input
                      required
                      value={form.phone}
                      onChange={(event) => update("phone", event.target.value)}
                      className="pp-field mt-1"
                      placeholder="0999 123 456"
                      autoComplete="tel"
                      inputMode="tel"
                      enterKeyHint="next"
                    />
                    <span className="mt-1 block text-[11px] text-ink-subtle">
                      Use the number that can receive calls or WhatsApp about this order.
                    </span>
                  </label>
                  <label className="block">
                    <span className="text-[12.5px] font-medium text-ink">
                      {t(lang, "checkout.email")} ({t(lang, "common.optional")})
                    </span>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(event) => update("email", event.target.value)}
                      className="pp-field mt-1"
                      autoComplete="email"
                      inputMode="email"
                    />
                  </label>
                </div>
              </section>
            )}

            {/* Step 2: fulfilment */}
            {step === 1 && (
              <section className="rounded-xl border border-line bg-card p-4 shadow-sm sm:p-5">
                <h2 ref={headingRef} tabIndex={-1} className="text-[15px] font-semibold text-navy-900 focus:outline-none">
                  {t(lang, "checkout.fulfilment")}
                </h2>
                <div className="mt-3 grid gap-2">
                  <label className="block cursor-pointer">
                    <input
                      type="radio"
                      name="fulfilment"
                      checked={form.fulfilment === "pickup"}
                      onChange={() => {
                        update("fulfilment", "pickup");
                        setError("");
                      }}
                      className="peer sr-only"
                    />
                    <span className="flex min-h-14 items-center gap-3 rounded-lg border border-line bg-white p-3 transition-colors peer-checked:border-navy-900 peer-checked:bg-navy-50 peer-focus-visible:ring-2 peer-focus-visible:ring-verdigris">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-verdigris-soft text-verdigris">
                        <ShoppingBag className="h-[18px] w-[18px]" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13.5px] font-semibold text-navy-900">
                          Pick up at our shop
                        </span>
                        <span className="text-[11.5px] text-ink-muted">Free · Dedza Boma</span>
                      </span>
                      <span className="font-mono text-[12px] font-semibold text-verdigris">
                        {t(lang, "common.free")}
                      </span>
                    </span>
                  </label>

                  <label className="block cursor-pointer">
                    <input
                      type="radio"
                      name="fulfilment"
                      checked={form.fulfilment === "delivery"}
                      onChange={() => {
                        update("fulfilment", "delivery");
                        setError("");
                      }}
                      className="peer sr-only"
                    />
                    <span className="flex min-h-14 items-center gap-3 rounded-lg border border-line bg-white p-3 transition-colors peer-checked:border-navy-900 peer-checked:bg-navy-50 peer-focus-visible:ring-2 peer-focus-visible:ring-verdigris">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-verdigris-soft text-verdigris">
                        <Truck className="h-[18px] w-[18px]" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13.5px] font-semibold text-navy-900">
                          {t(lang, "checkout.delivery")}
                        </span>
                        <span className="text-[11.5px] text-ink-muted">
                          {deliveryCharge === 0
                            ? "Free delivery in Dedza town"
                            : `Delivery fee ${formatMWK(deliveryFee)}`}
                        </span>
                      </span>
                      <span className="font-mono text-[12px] font-semibold text-verdigris">
                        {deliveryCharge === 0 ? t(lang, "common.free") : formatMWK(deliveryCharge)}
                      </span>
                    </span>
                  </label>
                </div>

                {form.fulfilment === "delivery" && (
                  <label className="mt-3 block">
                    <span className="text-[12.5px] font-medium text-ink">
                      {t(lang, "checkout.address")} <span className="text-crimson">*</span>
                    </span>
                    <textarea
                      required
                      value={form.address}
                      onChange={(event) => update("address", event.target.value)}
                      rows={3}
                      autoComplete="street-address"
                      placeholder="Area, street, landmark or shop name"
                      className="pp-field mt-1"
                    />
                  </label>
                )}

                <label className="mt-3 block">
                  <span className="text-[12.5px] font-medium text-ink">
                    {t(lang, "checkout.notes")} ({t(lang, "common.optional")})
                  </span>
                  <textarea
                    value={form.notes}
                    onChange={(event) => update("notes", event.target.value)}
                    rows={2}
                    placeholder="Deadline, delivery instructions or anything we should know"
                    className="pp-field mt-1"
                  />
                </label>
              </section>
            )}

            {/* Step 3: payment */}
            {step === 2 && (
              <section className="rounded-xl border border-line bg-card p-4 shadow-sm sm:p-5">
                <h2 ref={headingRef} tabIndex={-1} className="text-[15px] font-semibold text-navy-900 focus:outline-none">
                  {t(lang, "checkout.paymentMethod")}
                </h2>
                <p className="mt-0.5 text-[12px] text-ink-muted">
                  Choose how you will pay. We show the amount to pay and the shop details on the next
                  page. Printing starts after we confirm your payment.
                </p>
                <div className="mt-3 grid gap-2">
                  {PAYMENT_OPTIONS.map((option) => {
                    const checked = form.paymentMethod === option.value;
                    return (
                      <label key={option.value} className="block cursor-pointer">
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={checked}
                          onChange={() => update("paymentMethod", option.value)}
                          className="peer sr-only"
                        />
                        <span className="flex min-h-14 items-center gap-3 rounded-lg border border-line bg-white p-3 transition-colors peer-checked:border-navy-900 peer-checked:bg-navy-50 peer-focus-visible:ring-2 peer-focus-visible:ring-verdigris">
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-surface-muted text-navy-900">
                            <option.Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[13.5px] font-semibold text-navy-900">
                              {t(lang, option.labelKey)}
                            </span>
                            <span className="text-[11.5px] text-ink-muted">{option.hint}</span>
                          </span>
                          <span
                            aria-hidden="true"
                            className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
                              checked ? "border-verdigris bg-verdigris" : "border-line-strong bg-white"
                            }`}
                          >
                            {checked && <Check className="h-3 w-3 text-white" />}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>

                <label className="mt-3 block">
                  <span className="text-[12.5px] font-medium text-ink">
                    {t(lang, "checkout.paymentRef")} ({t(lang, "common.optional")})
                  </span>
                  <input
                    value={form.paymentRef}
                    onChange={(event) => update("paymentRef", event.target.value)}
                    placeholder="Transaction ID or reference (optional)"
                    className="pp-field mt-1"
                  />
                  <span className="mt-1 block text-[11px] text-ink-subtle">
                    You can also send this on WhatsApp after paying.
                  </span>
                </label>
              </section>
            )}

            {/* Step 4: review */}
            {step === 3 && (
              <section className="space-y-3">
                <div className="rounded-xl border border-line bg-card p-4 shadow-sm sm:p-5">
                  <h2 ref={headingRef} tabIndex={-1} className="text-[15px] font-semibold text-navy-900 focus:outline-none">
                    Review your order
                  </h2>

                  <dl className="mt-3 divide-y divide-line text-[12.5px]">
                    <div className="flex items-start justify-between gap-3 py-2.5">
                      <div className="min-w-0">
                        <dt className="text-ink-subtle">Contact</dt>
                        <dd className="mt-0.5 font-medium text-ink">
                          {form.name}
                          <span className="block font-normal text-ink-muted">
                            {form.phone}
                            {form.email ? ` · ${form.email}` : ""}
                          </span>
                        </dd>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(0)}
                        className="min-h-10 shrink-0 px-1 text-[12px] font-semibold text-verdigris"
                      >
                        Edit
                      </button>
                    </div>
                    <div className="flex items-start justify-between gap-3 py-2.5">
                      <div className="min-w-0">
                        <dt className="text-ink-subtle">
                          {form.fulfilment === "delivery"
                            ? t(lang, "checkout.delivery")
                            : t(lang, "checkout.pickup")}
                        </dt>
                        <dd className="mt-0.5 font-medium text-ink">
                          {form.fulfilment === "delivery" ? form.address : "Pickup at our shop, Dedza Boma"}
                          {form.notes ? (
                            <span className="block font-normal text-ink-muted">{form.notes}</span>
                          ) : null}
                        </dd>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="min-h-10 shrink-0 px-1 text-[12px] font-semibold text-verdigris"
                      >
                        Edit
                      </button>
                    </div>
                    <div className="flex items-start justify-between gap-3 py-2.5">
                      <div className="min-w-0">
                        <dt className="text-ink-subtle">{t(lang, "checkout.paymentMethod")}</dt>
                        <dd className="mt-0.5 font-medium text-ink">
                          {selectedPayment ? t(lang, selectedPayment.labelKey) : form.paymentMethod}
                          {form.paymentRef ? (
                            <span className="block font-normal text-ink-muted">
                              Ref: {form.paymentRef}
                            </span>
                          ) : null}
                        </dd>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="min-h-10 shrink-0 px-1 text-[12px] font-semibold text-verdigris"
                      >
                        Edit
                      </button>
                    </div>
                  </dl>
                </div>

                <div className="rounded-xl border border-line bg-card p-4 shadow-sm sm:p-5">
                  <h3 className="text-[13px] font-semibold text-navy-900">Order summary</h3>
                  <ul className="mt-2 divide-y divide-line text-[12.5px]">
                    {items.map((item) => (
                      <li key={item.key} className="flex justify-between gap-3 py-2.5">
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
                      <dd className="font-mono tabular-nums">{formatMWK(subtotal)}</dd>
                    </div>
                    <div className="flex justify-between text-ink-muted">
                      <dt>{t(lang, "common.deliveryFee")}</dt>
                      <dd className="font-mono tabular-nums">
                        {deliveryCharge === 0 ? t(lang, "common.free") : formatMWK(deliveryCharge)}
                      </dd>
                    </div>
                    <div className="flex justify-between border-t border-line pt-2 text-[15px] font-semibold text-navy-900">
                      <dt>{t(lang, "common.total")}</dt>
                      <dd className="font-mono tabular-nums">{formatMWK(total)}</dd>
                    </div>
                  </dl>
                  <p className="mt-3 text-[11.5px] leading-relaxed text-ink-muted">
                    You will see the exact amount and payment instructions on the next page. Please
                    confirm on WhatsApp after paying so we can start printing.
                  </p>
                  {error && (
                    <p role="alert" className="mt-3 rounded-lg bg-crimson-soft p-3 text-[12.5px] text-crimson">
                      {error}
                    </p>
                  )}
                  <div className="mt-4 hidden lg:block">
                    <button type="submit" disabled={submitting} className="pp-btn-primary w-full">
                      {submitting ? "Placing order…" : t(lang, "checkout.placeOrder")}
                      {!submitting && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* Desktop step navigation */}
            <div className="mt-4 hidden items-center justify-between gap-3 lg:flex">
              {step > 0 ? (
                <button type="button" onClick={goBack} className="pp-btn-secondary">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back
                </button>
              ) : (
                <Link href="/cart" className="pp-btn-secondary">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back to basket
                </Link>
              )}
              {!isLast && (
                <button type="button" onClick={goNext} className="pp-btn-primary">
                  Continue
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Desktop order summary */}
          <aside className="hidden h-fit rounded-xl border border-line bg-card p-5 shadow-sm lg:sticky lg:top-6 lg:block">
            <h2 className="text-[14px] font-semibold text-navy-900">Order summary</h2>
            <ul className="mt-3 space-y-3 text-[12.5px]">
              {items.map((item) => (
                <li key={item.key} className="flex justify-between gap-3">
                  <span className="min-w-0">
                    <span className="font-medium text-ink">{item.productName}</span>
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
            <dl className="mt-4 space-y-1.5 border-t border-line pt-3 text-[12.5px]">
              <div className="flex justify-between text-ink-muted">
                <dt>{t(lang, "common.subtotal")}</dt>
                <dd className="font-mono tabular-nums">{formatMWK(subtotal)}</dd>
              </div>
              <div className="flex justify-between text-ink-muted">
                <dt>{t(lang, "common.deliveryFee")}</dt>
                <dd className="font-mono tabular-nums">
                  {deliveryCharge === 0 ? t(lang, "common.free") : formatMWK(deliveryCharge)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2 text-[15px] font-semibold text-navy-900">
                <dt>{t(lang, "common.total")}</dt>
                <dd className="font-mono tabular-nums">{formatMWK(total)}</dd>
              </div>
            </dl>
            <p className="mt-3 text-[11.5px] leading-relaxed text-ink-muted">
              Prices are in Malawi Kwacha (MWK). Payment is verified before printing starts.
            </p>
          </aside>
        </div>

        {/* Mobile action bar above bottom navigation */}
        <div className="pp-sticky-above-nav fixed inset-x-0 z-30 border-t border-line bg-white/97 px-4 py-2.5 shadow-[0_-4px_16px_rgba(16,42,67,0.10)] backdrop-blur lg:hidden">
          <div className="mx-auto flex max-w-lg items-center gap-2">
            {step > 0 ? (
              <button type="button" onClick={goBack} className="pp-btn-secondary shrink-0 !px-3" aria-label="Back">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span className="hidden min-[360px]:inline">Back</span>
              </button>
            ) : (
              <Link href="/cart" className="pp-btn-secondary shrink-0 !px-3" aria-label="Back to basket">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span className="hidden min-[360px]:inline">Basket</span>
              </Link>
            )}
            {isLast ? (
              <button
                key="mobile-place-order"
                type="submit"
                disabled={submitting}
                className="pp-btn-primary min-w-0 flex-1 !px-3"
              >
                <span className="truncate">
                  {submitting ? "Placing order…" : `${t(lang, "checkout.placeOrder")} · ${formatMWK(total)}`}
                </span>
              </button>
            ) : (
              <button
                key="mobile-continue"
                type="button"
                onClick={goNext}
                className="pp-btn-primary min-w-0 flex-1 !px-3"
              >
                Continue
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
