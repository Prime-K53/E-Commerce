import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowRight, ClipboardList, RotateCcw, Truck } from "lucide-react";
import { db } from "@/lib/db";
import { getCustomerSession } from "@/lib/auth/session";
import { formatMWK } from "@/lib/money";
import { STATUS_META, type OrderStatus } from "@/lib/orders";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";

export const metadata = { title: "Orders | Prime Printing" };

function statusTone(status: string): string {
  switch (status) {
    case "PAID":
    case "READY":
    case "COLLECTED":
    case "DELIVERED":
      return "bg-verdigris-soft text-verdigris";
    case "PRINTING":
      return "bg-navy-50 text-navy-900";
    case "ON_HOLD":
    case "PENDING_PAYMENT":
    case "CANCELLED":
      return "bg-ochre-soft text-ochre-600";
    default:
      return "bg-surface-muted text-ink-muted";
  }
}

export default async function AccountOrdersPage() {
  const session = await getCustomerSession();
  if (!session?.user) redirect("/account/login");
  const lang = await getLang();
  const orders = await db.order.findMany({
    where: { customerId: session.user.customerId },
    orderBy: { createdAt: "desc" },
    take: 30,
    include: { items: { select: { quantity: true } } },
  });

  return (
    <div className="pp-screen mx-auto w-full max-w-3xl px-4 pb-6 pt-4 sm:px-6 sm:pt-8 lg:py-12">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-verdigris">
            Prime Printing
          </p>
          <h1 className="mt-0.5 font-display text-[24px] font-semibold tracking-tight text-navy-900 sm:text-[30px]">
            {t(lang, "nav.orders")}
          </h1>
          <p className="mt-0.5 text-[12px] text-ink-muted">
            Orders placed with your account, {session.user.name}.
          </p>
        </div>
        <Link href="/track" className="pp-btn-secondary shrink-0 !min-h-10 !px-3 !text-[12px]">
          <Truck className="h-3.5 w-3.5" aria-hidden="true" />
          Track
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="mt-5 flex flex-col items-center rounded-xl border border-dashed border-line-strong bg-white px-6 py-10 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-surface-muted text-ink-subtle">
            <ClipboardList className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="mt-3 font-display text-[17px] font-semibold text-navy-900">No orders yet</p>
          <p className="mt-1 max-w-xs text-[12.5px] leading-relaxed text-ink-muted">
            Orders you place while signed in appear here. Guest orders can be tracked with the order
            number and phone number.
          </p>
          <div className="mt-4 flex w-full max-w-xs flex-col gap-2">
            <Link href="/shop" className="pp-btn-primary w-full">
              Start shopping
            </Link>
            <Link href="/track" className="pp-btn-secondary w-full">
              Track a guest order
            </Link>
          </div>
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {orders.map((order) => {
            const statusLabel =
              STATUS_META[order.status as OrderStatus]?.[lang] ?? order.status.replace(/_/g, " ");
            const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
            const detailHref = `/order/${order.orderNo}?phone=${encodeURIComponent(order.phone)}`;
            return (
              <li
                key={order.id}
                className="rounded-xl border border-line bg-card p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-[15px] font-semibold tabular-nums text-navy-900">
                      {order.orderNo}
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-ink-muted">
                      {new Date(order.createdAt).toLocaleDateString(undefined, {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}{" "}
                      · {itemCount} {itemCount === 1 ? "item" : "items"}
                    </p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusTone(
                      order.status
                    )}`}
                  >
                    {statusLabel}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
                  <div>
                    <p className="text-[10.5px] leading-none text-ink-subtle">
                      {t(lang, "common.total")}
                    </p>
                    <p className="mt-1 font-mono text-[15px] font-semibold tabular-nums text-navy-900">
                      {formatMWK(order.total)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/reorder/${order.orderNo}`}
                      className="grid h-10 w-10 place-items-center rounded-lg border border-line text-navy-900 hover:bg-surface-muted"
                      aria-label={`Reorder ${order.orderNo}`}
                      title="Reorder"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      href={detailHref}
                      className="pp-btn-primary !min-h-10 !px-3.5 !text-[12.5px]"
                    >
                      Details
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
