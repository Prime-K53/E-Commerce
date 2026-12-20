"use client";

import { useEffect, useState, useCallback, type ReactNode } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle, Loader2, RotateCcw, ShoppingCart } from "lucide-react";
import { formatMWK } from "@/lib/money";

type ReorderItem = {
  originalProductName: string;
  slug: string | null;
  options: Record<string, string>;
  quantity: number;
  originalUnitPrice: number;
  currentUnitPrice: number | null;
  priceDifference: number;
  available: boolean;
  discontinued: boolean;
  requestedQuantityAvailable: boolean;
  stockAvailable: number | null;
};

type Proposal = {
  orderNo: string;
  items: ReorderItem[];
  priceChanges: number;
  unavailable: number;
  note: string;
};

export default function ReorderPage() {
  const params = useParams<{ orderNo: string }>();
  const router = useRouter();
  const orderNo = params?.orderNo ?? "";

  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [confirming, setConfirming] = useState(false);
  const [confirmMessage, setConfirmMessage] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const load = useCallback(async () => {
  setLoading(true);
  setError(null);
  try {
  const res = await fetch(`/api/reorder/${encodeURIComponent(orderNo)}`, { cache: "no-store" });
  const data = await res.json();
  if (!res.ok) {
  setError(data.error ?? "Could not load this order.");
  setProposal(null);
  } else {
  setProposal(data);
  setQuantities(
  Object.fromEntries(data.items.map((item: ReorderItem, i: number) => [i, item.quantity]))
  );
  }
  } catch {
  setError("Network error. Please try again.");
  setProposal(null);
  } finally {
  setLoading(false);
  }
  }, [orderNo]);

  useEffect(() => {
  const id = setTimeout(() => { void load(); }, 0);
  return () => clearTimeout(id);
  }, [load]);

  const setQty = (index: number, value: number) => {
  const clamped = Math.max(0, Math.min(9999, value));
  setQuantities((prev) => ({ ...prev, [index]: clamped }));
  };

  const resolveItem = (item: ReorderItem, index: number): ReorderItem => {
  const qty = quantities[index] ?? item.quantity;
  const outOfStock = item.discontinued || (item.stockAvailable != null && qty > item.stockAvailable);
  const unitDelta = item.currentUnitPrice != null ? item.currentUnitPrice - item.originalUnitPrice : 0;
  return {
  ...item,
  quantity: qty,
  priceDifference: unitDelta * qty,
  available: !outOfStock,
  requestedQuantityAvailable: !outOfStock,
  };
  };

  const items = proposal ? proposal.items.map(resolveItem) : [];
  const anyUnavailable = items.some((item) => !item.available || item.discontinued);
  const totalDelta = items.reduce((sum, item) => sum + item.priceDifference, 0);

  const confirm = async () => {
  if (anyUnavailable) return;
  setConfirming(true);
  setConfirmMessage(null);
  try {
  const res = await fetch(`/api/reorder/${encodeURIComponent(orderNo)}/confirm`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ quantities }),
  });
  const data = await res.json();
  if (!res.ok) {
  setConfirmMessage(data.error ?? "Could not prepare your reorder.");
  return;
  }
  setConfirmed(true);
  setConfirmMessage("Your reorder has been prepared in the cart. Review and check out.");
  setTimeout(() => router.push("/cart"), 1800);
  } catch {
  setConfirmMessage("Network error. Please try again.");
  } finally {
  setConfirming(false);
  }
  };

  if (loading) {
  return (
  <Shell>
  <div className="flex items-center justify-center py-24">
  <Loader2 className="h-8 w-8 animate-spin text-accent-600" />
  <span className="ml-3 text-muted dark:text-navy-100/70">Loading your reorder…</span>
  </div>
  </Shell>
  );
  }

  if (error || !proposal) {
  return (
  <Shell>
  <div className="mt-16 rounded-2xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900 dark:bg-red-950/40">
  <AlertTriangle className="mx-auto h-8 w-8 text-red-600 dark:text-red-400" />
  <h1 className="mt-3 text-lg font-semibold text-red-900 dark:text-red-100">Reorder unavailable</h1>
  <p className="mt-1 text-sm text-red-800/80 dark:text-red-200/80">{error ?? "This order could not be loaded."}</p>
  <Link href="/account/orders" className="mt-4 inline-block text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400">
  Back to my orders
  </Link>
  </div>
  </Shell>
  );
  }

  return (
  <Shell>
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
  <div>
  <h1 className="text-2xl font-semibold tracking-tight text-navy-900 dark:text-white sm:text-3xl">
  Reorder {proposal.orderNo}
  </h1>
  <p className="mt-1 text-sm text-muted dark:text-navy-100/70">
  {proposal.note} Prices and stock are checked against current records before you confirm.
  </p>
  </div>
  <Link
  href="/account/orders"
  className="text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400"
  >
  Back to orders
  </Link>
  </div>

  {(proposal.priceChanges > 0 || proposal.unavailable > 0) && (
  <div className="mb-6 flex flex-wrap gap-3">
  {proposal.priceChanges > 0 && (
  <SummaryChip
  tone="warn"
  text={`${proposal.priceChanges} item(s) with price changes${totalDelta !== 0 ? ` · net ${formatMWK(totalDelta)}` : ""}`}
  />
  )}
  {proposal.unavailable > 0 && (
  <SummaryChip tone="danger" text={`${proposal.unavailable} item(s) unavailable`} />
  )}
  {proposal.priceChanges === 0 && proposal.unavailable === 0 && (
  <SummaryChip tone="success" text="Prices and availability unchanged" />
  )}
  </div>
  )}

  <div className="overflow-x-auto rounded-xl border border-line bg-card shadow-sm dark:border-navy-800 dark:bg-navy-900">
  <table className="w-full min-w-[620px] text-left text-sm">
  <thead>
  <tr className="border-b border-line bg-navy-50/60 text-xs uppercase tracking-wide text-muted dark:border-navy-800 dark:bg-navy-800/40 dark:text-navy-100/70">
  <th className="px-4 py-3 font-medium">Item</th>
  <th className="px-4 py-3 font-medium">Qty</th>
  <th className="px-4 py-3 font-medium">Old price</th>
  <th className="px-4 py-3 font-medium">New price</th>
  <th className="px-4 py-3 font-medium">Status</th>
  </tr>
  </thead>
  <tbody className="divide-y divide-line dark:divide-navy-800">
  {items.map((item, index) => {
  const qty = quantities[index] ?? item.quantity;
  return (
  <tr key={`${item.slug ?? index}-${index}`} className={item.discontinued || !item.available ? "bg-red-50/40 dark:bg-red-950/20" : undefined}>
  <td className="px-4 py-3">
  <p className="font-medium text-navy-900 dark:text-white">{item.originalProductName}</p>
  {item.slug && (
  <Link href={`/products/${item.slug}`} className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400">
  View product
  </Link>
  )}
  <Options options={item.options} />
  </td>
  <td className="px-4 py-3">
  <input
  type="number"
  min={0}
  max={item.stockAvailable ?? 9999}
  value={qty}
  disabled={item.discontinued || !item.available}
  onChange={(e) => setQty(index, Number(e.target.value))}
  aria-label={`Quantity for ${item.originalProductName}`}
  className="w-20 rounded-lg border border-line bg-white px-2 py-1 text-navy-900 disabled:opacity-50 dark:border-navy-700 dark:bg-navy-950 dark:text-white"
  />
  {item.stockAvailable != null && (
  <p className="mt-1 text-xs text-muted dark:text-navy-100/70">
  {item.stockAvailable} in stock
  </p>
  )}
  </td>
  <td className="px-4 py-3 text-muted dark:text-navy-100/70">{formatMWK(item.originalUnitPrice)}</td>
  <td className="px-4 py-3">
  {item.currentUnitPrice == null ? (
  <span className="text-muted dark:text-navy-100/70">—</span>
  ) : (
  <span className={item.priceDifference !== 0 ? "font-medium text-amber-700 dark:text-amber-300" : "font-medium text-navy-900 dark:text-white"}>
  {formatMWK(item.currentUnitPrice)}
  {item.priceDifference !== 0 && (
  <span className="ml-1 text-xs">
  ({item.priceDifference > 0 ? "+" : ""}
  {formatMWK(item.priceDifference / Math.max(1, qty))})
  </span>
  )}
  </span>
  )}
  </td>
  <td className="px-4 py-3">
  {item.discontinued ? (
  <Badge tone="danger">Discontinued</Badge>
  ) : !item.available ? (
  <Badge tone="warn">Unavailable</Badge>
  ) : item.priceDifference !== 0 ? (
  <Badge tone="info">Price updated</Badge>
  ) : (
  <Badge tone="success">Available</Badge>
  )}
  </td>
  </tr>
  );
  })}
  </tbody>
  </table>
  </div>

  {confirmed && (
  <div className="mt-6 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100">
  <CheckCircle className="h-5 w-5 shrink-0" />
  {confirmMessage}
  </div>
  )}

  {!confirmed && (
  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-card p-4 shadow-sm dark:border-navy-800 dark:bg-navy-900">
  <p className="text-sm text-muted dark:text-navy-100/70">
  {anyUnavailable
  ? "Some items are unavailable or discontinued. Adjust or remove them before confirming."
  : "Confirming loads these items into your cart at current prices. You can review and check out next."}
  </p>
  <button
  onClick={confirm}
  disabled={anyUnavailable || confirming}
  className="inline-flex items-center gap-2 rounded-lg bg-accent-600 px-4 py-2 text-sm font-semibold text-white hover:bg-accent-700 disabled:cursor-not-allowed disabled:opacity-50"
  >
  {confirming ? (
  <>
  <Loader2 className="h-4 w-4 animate-spin" /> Preparing…
  </>
  ) : (
  <>
  <ShoppingCart className="h-4 w-4" /> Prepare reorder in cart
  </>
  )}
  </button>
  </div>
  )}

  {!confirmed && (
  <div className="mt-4 flex items-center gap-2 text-sm text-muted dark:text-navy-100/70">
  <RotateCcw className="h-4 w-4" />
  <button onClick={() => void load()} className="font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400">
  Refresh prices and stock
  </button>
  </div>
  )}
  </Shell>
  );
}

function Options({ options }: { options: Record<string, string> }) {
  const entries = Object.entries(options);
  if (entries.length === 0) return null;
  return (
  <p className="mt-1 text-xs text-muted dark:text-navy-100/70">
  {entries.map(([, label]) => label).join(" · ")}
  </p>
  );
}

function SummaryChip({ tone, text }: { tone: "success" | "warn" | "danger"; text: string }) {
  const tones = {
  success: "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200",
  warn: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200",
  danger: "border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200",
  };
  return (
  <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${tones[tone]}`}>
  {text}
  </span>
  );
}

function Badge({ tone, children }: { tone: "success" | "warn" | "danger" | "info"; children: ReactNode }) {
  const tones = {
  success: "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200",
  warn: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-200",
  danger: "border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200",
  info: "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-200",
  };
  return (
  <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>
  {children}
  </span>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
  <div className="pp-screen mx-auto w-full max-w-4xl px-4 pb-6 pt-5 sm:px-6 lg:py-10">{children}</div>
  );
}