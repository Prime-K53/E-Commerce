import { redirect } from "next/navigation";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  Package,
  FileText,
  ShoppingBag,
  Truck,
  CreditCard,
  Wallet,
  Building2,
  RotateCcw,
  ClipboardList,
  CircleAlert,
} from "lucide-react";
import { db } from "@/lib/db";
import { getCustomerSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { formatMWK } from "@/lib/money";
import { getLang } from "@/lib/lang";
import { LangToggle } from "@/components/lang-toggle";
import { LogoutButton } from "@/components/account/logout-button";
import type { Prisma } from "@prisma/client";

/** An order with the relations the dashboard renders. */
type DashboardOrder = Prisma.OrderGetPayload<{
  include: {
    items: true;
    payments: true;
    invoices: true;
    production: { include: { stages: { orderBy: { timestamp: "asc" } } } };
    delivery: { include: { trackingPoints: { orderBy: { timestamp: "desc" }, take: 1 } } };
  };
}>;

/** An active delivery with its order link and latest tracking point. */
type DashboardDelivery = Prisma.DeliveryGetPayload<{
  include: {
    order: { select: { orderNo: true; status: true; total: true } };
    trackingPoints: { orderBy: { timestamp: "desc" }, take: 1 };
  };
}>;

export const metadata = { title: "My Account | Prime Printing" };

const ACTIVE_ORDER_STATUSES = ["PENDING_PAYMENT", "PAID", "PRINTING", "READY", "ON_HOLD"];
const ACTIVE_DELIVERY_STATUSES = ["PREPARED", "AWAITING_DISPATCH", "DRIVER_ASSIGNED", "IN_TRANSIT", "ARRIVED", "RESCHEDULED"];
const OPEN_QUOTATION_STATUSES = ["SUBMITTED", "UNDER_REVIEW", "QUOTED", "AWAITING_CUSTOMER_RESPONSE"];
const OPEN_INVOICE_STATUSES = ["ISSUED", "PARTIALLY_PAID", "OVERDUE"];

export default async function AccountDashboard() {
  const session = await getCustomerSession();
  if (!session?.user) redirect("/account/login");
  const user = session.user;
  const lang = await getLang();

  const customer = await db.customer.findUnique({
    where: { id: user.customerId },
    include: { category: true, branches: { orderBy: { createdAt: "asc" } } },
  });
  if (!customer) redirect("/account/login");

  const isBusiness = customer.type === "business";
  const approved = customer.status === "APPROVED";

  // Retail customers must not see credit or business-account functionality.
  const canViewCredit = isBusiness && approved && hasPermission(user, "credit.view");
  const canManageBranches = isBusiness && approved && hasPermission(user, "branch.manage");
  const canManageUsers = isBusiness && approved && hasPermission(user, "account.manage");

  // ---- Data gathering (single pass, permission-filtered) ----
  const orders: DashboardOrder[] = await db.order.findMany({
    where: { customerId: user.customerId },
    orderBy: { createdAt: "desc" },
    take: 8,
    include: {
      items: true,
      payments: true,
      invoices: true,
      production: { include: { stages: { orderBy: { timestamp: "asc" } } } },
      delivery: { include: { trackingPoints: { orderBy: { timestamp: "desc" }, take: 1 } } },
    },
  });

  const openQuotations = await db.quotation.findMany({
    where: {
      customerId: user.customerId,
      status: { in: OPEN_QUOTATION_STATUSES },
    },
    orderBy: { updatedAt: "desc" },
    take: 5,
  });

  const openInvoices = await db.invoice.findMany({
    where: { customerId: user.customerId, status: { in: OPEN_INVOICE_STATUSES } },
    orderBy: { dueDate: "asc" },
    take: 10,
  });

  const recentPayments = await db.payment.findMany({
    where: { customerId: user.customerId, status: { in: ["PAID", "PARTIALLY_PAID"] } },
    orderBy: { createdAt: "desc" },
    take: 6,
  });

  const activeDeliveries: DashboardDelivery[] = await db.delivery.findMany({
    where: {
      customerId: user.customerId,
      status: { in: ACTIVE_DELIVERY_STATUSES },
    },
    orderBy: { updatedAt: "desc" },
    take: 5,
    include: {
      order: { select: { orderNo: true, status: true, total: true } },
      trackingPoints: { orderBy: { timestamp: "desc" }, take: 1 },
    },
  });

  const creditAccount = canViewCredit
    ? await db.creditAccount.findFirst({
        where: { customerId: user.customerId, status: "APPROVED" },
        include: { transactions: { orderBy: { createdAt: "desc" }, take: 1 } },
      })
    : null;

  const activeOrders: DashboardOrder[] = orders.filter((order) => ACTIVE_ORDER_STATUSES.includes(order.status) || order.onHold);
  const openQuotationCount = openQuotations.length;
  const outstandingInvoiceTotal = openInvoices.reduce((sum, invoice) => sum + Math.max(0, invoice.total), 0);
  const paidToDate = recentPayments.reduce((sum, payment) => sum + payment.amount, 0);

  const creditUsed = creditAccount ? Math.max(0, creditAccount.limit - (creditAccount.transactions[0]?.balanceAfter ?? 0)) : 0;
  const availableCredit = creditAccount ? Math.max(0, creditAccount.limit - creditUsed) : 0;

  const recentPurchases: DashboardOrder[] = orders.filter((order) => !["CANCELLED"].includes(order.status)).slice(0, 5);

  return (
    <div className="pp-screen mx-auto w-full max-w-6xl px-4 pb-6 pt-4 sm:px-6 sm:pt-8 lg:py-10">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="mb-2 block h-1 w-10 rounded-full bg-verdigris" />
          <h1 className="text-[26px] font-semibold tracking-tight text-navy-900 sm:text-4xl dark:text-white">
            My Account
          </h1>
          <p className="mt-2 text-sm text-muted dark:text-navy-100/70">
            Welcome back, {user.name}.{" "}
            {isBusiness
              ? (customer.registeredName ?? "Business account")
              : "Individual customer"}
            {isBusiness && !approved ? " — your account is pending verification." : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <NavLink href="/shop">Shop</NavLink>
          <NavLink href="/account/orders">My orders</NavLink>
          <NavLink href="/track">Track an order</NavLink>
          <LangToggle initialLang={lang} />
          <LogoutButton />
        </div>
      </div>

      {/* Profile summary */}
      <section className="mt-8 rounded-2xl border border-line bg-card p-6 shadow-sm dark:border-navy-800 dark:bg-navy-900">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-verdigris-soft text-lg font-semibold text-verdigris dark:bg-navy-800 dark:text-blue-300">
              {initials(user.name)}
            </div>
            <div>
              <p className="font-semibold text-navy-900 dark:text-white">{user.name}</p>
              <p className="text-sm text-muted dark:text-navy-100/70">{user.email}</p>
              <p className="mt-1 text-xs text-muted dark:text-navy-100/70">
                Customer {customer.customerNo} · {customer.category.nameEn}
                {user.branchId ? " · assigned branch" : ""}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge tone="neutral">{isBusiness ? "Business account" : "Individual"}</Badge>
            <Badge tone={approved ? "success" : "warn"}>
              {approved ? "Approved" : "Pending verification"}
            </Badge>
            <Badge tone="neutral">{user.roleName.replace(/_/g, " ")}</Badge>
          </div>
        </div>
      </section>

      {/* Stat cards — role-aware */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          label="Active orders"
          value={activeOrders.length}
          href="/account/orders"
          icon={<Package className="h-5 w-5" />}
        />
        <StatCard
          label="Pending quotations"
          value={openQuotationCount}
          href="/account/quotations"
          icon={<FileText className="h-5 w-5" />}
        />
        <StatCard
          label="Outstanding invoices"
          value={formatMWK(outstandingInvoiceTotal)}
          href="/account/documents"
          icon={<CreditCard className="h-5 w-5" />}
        />
        {canViewCredit && creditAccount ? (
          <StatCard
            label="Available credit"
            value={formatMWK(availableCredit)}
            icon={<Wallet className="h-5 w-5" />}
            note={`of ${formatMWK(creditAccount.limit)} limit`}
          />
        ) : (
          <StatCard
            label="Active deliveries"
            value={activeDeliveries.length}
            href="/track"
            icon={<Truck className="h-5 w-5" />}
          />
        )}
      </div>

      {/* Primary grid */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Active orders + production progress */}
        <Section className="lg:col-span-2" title="Active orders" subtitle="Production progress and order status">
          {activeOrders.length === 0 ? (
            <EmptyState message="No active orders. Place an order or request a quote to get started." actionHref="/shop" actionLabel="Start shopping" />
          ) : (
            <ul className="mt-4 space-y-4">
              {activeOrders.map((order) => (
                <OrderRow key={order.id} order={order} />
              ))}
            </ul>
          )}
          <Link href="/account/orders" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400">
            View all orders <ArrowRight className="h-4 w-4" />
          </Link>
        </Section>

        {/* Active deliveries + live tracking */}
        <Section title="Active deliveries" subtitle="Live tracking and driver details">
          {activeDeliveries.length === 0 ? (
            <EmptyState message="No active deliveries." actionHref="/track" actionLabel="Track an order" />
          ) : (
            <ul className="mt-4 space-y-4">
              {activeDeliveries.map((delivery) => (
                <DeliveryRow key={delivery.id} delivery={delivery} />
              ))}
            </ul>
          )}
          <Link href="/track" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400">
            Track an order <ArrowRight className="h-4 w-4" />
          </Link>
        </Section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Pending quotations */}
        <Section title="Pending quotations" subtitle="Await your response or review status">
          {openQuotations.length === 0 ? (
            <EmptyState message="No pending quotations." actionHref="/request-quote" actionLabel="Request a quote" />
          ) : (
            <ul className="mt-4 space-y-3">
              {openQuotations.map((quotation) => (
                <li key={quotation.id} className="flex items-start justify-between gap-3 text-sm">
                  <div>
                    <p className="font-medium text-navy-900 dark:text-white">{quotation.quotationNo}</p>
                    <p className="text-xs text-muted dark:text-navy-100/70">
                      {quotation.total != null ? formatMWK(quotation.total) : "Pending price"}
                      {quotation.validUntil ? ` · valid until ${new Date(quotation.validUntil).toLocaleDateString()}` : ""}
                    </p>
                  </div>
                  <Badge tone={quotation.status === "QUOTED" ? "info" : "warn"}>{quotation.status.replace(/_/g, " ")}</Badge>
                </li>
              ))}
            </ul>
          )}
          <Link href="/account/quotations" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400">
            View quotations <ArrowRight className="h-4 w-4" />
          </Link>
        </Section>

        {/* Outstanding invoices + account balance */}
        <Section title="Outstanding invoices" subtitle="Open balances and account total">
          {openInvoices.length === 0 ? (
            <EmptyState message="No outstanding invoices. Your account is clear." />
          ) : (
            <>
              <dl className="mt-4 space-y-2 text-sm">
                {openInvoices.slice(0, 5).map((invoice) => (
                  <div key={invoice.id} className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-navy-900 dark:text-white">{invoice.invoiceNo}</p>
                      <p className="text-xs text-muted dark:text-navy-100/70">
                        Due {invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : "—"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-navy-900 dark:text-white">{formatMWK(invoice.total)}</p>
                      <Badge
                        tone={invoice.status === "OVERDUE" ? "danger" : invoice.status === "PARTIALLY_PAID" ? "warn" : "info"}
                        className="mt-1"
                      >
                        {invoice.status.replace(/_/g, " ")}
                      </Badge>
                    </div>
                  </div>
                ))}
              </dl>
              <div className="mt-3 flex items-center justify-between border-t border-line pt-3 dark:border-navy-800">
                <span className="text-sm text-muted dark:text-navy-100/70">Account balance</span>
                <span className="font-semibold text-navy-900 dark:text-white">{formatMWK(outstandingInvoiceTotal)}</span>
              </div>
            </>
          )}
          <Link href="/account/documents" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400">
            Document centre <ArrowRight className="h-4 w-4" />
          </Link>
        </Section>

        {/* Payment history */}
        <Section title="Payment history" subtitle="Recent payments against orders and invoices">
          {recentPayments.length === 0 ? (
            <EmptyState message="No payments recorded yet." />
          ) : (
            <ul className="mt-4 space-y-3">
              {recentPayments.map((payment) => (
                <li key={payment.id} className="flex items-center justify-between gap-3 text-sm">
                  <div>
                    <p className="font-medium text-navy-900 dark:text-white">{payment.paymentNo}</p>
                    <p className="text-xs text-muted dark:text-navy-100/70">
                      {payment.method.replace(/_/g, " ")} · {new Date(payment.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="font-medium text-navy-900 dark:text-white">{formatMWK(payment.amount)}</span>
                </li>
              ))}
            </ul>
          )}
          {paidToDate > 0 && (
            <p className="mt-3 text-xs text-muted dark:text-navy-100/70">
              Recent paid total: {formatMWK(paidToDate)}
            </p>
          )}
        </Section>
      </div>

      {/* Recent purchases + quick reorder */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Section className="lg:col-span-2" title="Recent purchases" subtitle="One-click reorder available">
          {recentPurchases.length === 0 ? (
            <EmptyState message="No purchases yet." actionHref="/shop" actionLabel="Start shopping" />
          ) : (
            <ul className="mt-4 divide-y divide-line dark:divide-navy-800">
              {recentPurchases.map((order) => (
                <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-medium text-navy-900 dark:text-white">{order.orderNo}</p>
                    <p className="text-xs text-muted dark:text-navy-100/70">
                      {order.items.reduce((sum, item) => sum + item.quantity, 0)} items · {formatMWK(order.total)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={order.onHold ? "warn" : "neutral"}>{order.status.replace(/_/g, " ")}</Badge>
                    <ReorderLink orderNo={order.orderNo} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <div className="space-y-6">
          {/* Shopping shortcuts */}
          <Section title="Shopping shortcuts">
            <ul className="mt-2 space-y-2 text-sm">
              <Shortcut href="/shop" icon={<ShoppingBag className="h-4 w-4" />} label="Browse products" />
              <Shortcut href="/cart" icon={<ShoppingBag className="h-4 w-4" />} label="Cart & checkout" />
              <Shortcut href="/request-quote" icon={<FileText className="h-4 w-4" />} label="Request a quotation" />
              <Shortcut href="/bulk-wholesale" icon={<Building2 className="h-4 w-4" />} label="Bulk & wholesale" />
              <Shortcut href="/custom-printing" icon={<ClipboardList className="h-4 w-4" />} label="Custom printing" />
              <Shortcut href="/track" icon={<Truck className="h-4 w-4" />} label="Track an order" />
            </ul>
          </Section>

          {/* Document centre quick links */}
          <Section title="Document centre">
            <ul className="mt-2 space-y-2 text-sm">
              {["Quotations", "Proforma invoices", "Payment receipts", "Delivery notes", "Account statements", "Tax invoices"].map((label) => (
                <li key={label}>
                  <Link href="/account/documents" className="flex items-center gap-2 text-muted hover:text-navy-900 dark:text-navy-100/70 dark:hover:text-white">
                    <FileText className="h-4 w-4 shrink-0" /> {label}
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        </div>
      </div>

      {/* Business-only: credit account, branch management, account users */}
      {isBusiness && approved && (canViewCredit || canManageBranches || canManageUsers) && (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {canViewCredit && creditAccount && (
            <Section title="Credit account" subtitle="Limit, used and available">
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-muted dark:text-navy-100/70">Credit limit</dt>
                  <dd className="font-medium text-navy-900 dark:text-white">{formatMWK(creditAccount.limit)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted dark:text-navy-100/70">Used</dt>
                  <dd className="font-medium text-navy-900 dark:text-white">{formatMWK(creditUsed)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted dark:text-navy-100/70">Available</dt>
                  <dd className="font-semibold text-accent-700 dark:text-accent-300">{formatMWK(availableCredit)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted dark:text-navy-100/70">Terms</dt>
                  <dd className="text-navy-900 dark:text-white">{creditAccount.termsDays} days</dd>
                </div>
              </dl>
              <Link href="/account/documents" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400">
                View account statement <ArrowRight className="h-4 w-4" />
              </Link>
            </Section>
          )}

          {canManageBranches && (
            <Section title="Branches" subtitle={`${customer.branches.length} branch${customer.branches.length === 1 ? "" : "es"} on file`}>
              {customer.branches.length === 0 ? (
                <p className="mt-3 text-sm text-muted dark:text-navy-100/70">No branches registered yet.</p>
              ) : (
                <ul className="mt-3 space-y-2 text-sm">
                  {customer.branches.map((branch) => (
                    <li key={branch.id} className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-medium text-navy-900 dark:text-white">{branch.name}</p>
                        {branch.address && <p className="text-xs text-muted dark:text-navy-100/70">{branch.address}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-3 text-xs text-muted dark:text-navy-100/70">
                Branch management is handled by Prime Printing.
              </p>
            </Section>
          )}

          {canManageUsers && (
            <Section title="Account users" subtitle="Invite and manage your team">
              <p className="mt-3 text-sm text-muted dark:text-navy-100/70">
                Manage branches, roles and users from the business account area.
              </p>
              <p className="mt-3 text-xs text-muted dark:text-navy-100/70">
                Invitations, activation and role changes are processed by Prime Printing.
              </p>
            </Section>
          )}
        </div>
      )}

      {/* Onboarding hint for unverified businesses */}
      {isBusiness && !approved && (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100">
          <CircleAlert className="mt-0.5 h-5 w-5 shrink-0" />
          <p>
            Your business account is awaiting verification. Once approved you will get business pricing,
            credit facilities and multi-branch access. Continue browsing the shop in the meantime.
          </p>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Presentational components                                                    */
/* -------------------------------------------------------------------------- */

function OrderRow({ order }: { order: DashboardOrder }) {
  const progress = productionProgress(order.production);
  const detailHref = `/order/${order.orderNo}?phone=${encodeURIComponent(order.phone ?? "")}`;
  return (
    <li className="rounded-xl border border-line p-4 dark:border-navy-800">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <p className="font-semibold text-navy-900 dark:text-white">{order.orderNo}</p>
            <Badge tone={statusTone(order.status)}>{order.status.replace(/_/g, " ")}</Badge>
            {order.onHold && <Badge tone="warn">On hold</Badge>}
          </div>
          <p className="mt-1 text-sm text-muted dark:text-navy-100/70">
            {order.items.reduce((sum, item) => sum + item.quantity, 0)} items · {formatMWK(order.total)} ·{" "}
            {order.fulfilment === "pickup" ? "collection" : order.fulfilment === "delivery" ? "delivery" : "courier"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href={detailHref} className="text-sm font-semibold text-verdigris hover:text-verdigris dark:text-blue-300">
            View
          </Link>
          <ReorderLink orderNo={order.orderNo} />
        </div>
      </div>

      {progress && (
        <div className="mt-3">
          <div className="flex items-center justify-between text-xs text-muted dark:text-navy-100/70">
            <span>Production progress</span>
            <span>{progress.label}</span>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-line dark:bg-navy-800">
            <div className="h-full rounded-full bg-accent-500" style={{ width: `${progress.percent}%` }} />
          </div>
          {order.production?.stages && order.production.stages.length > 0 && (
            <p className="mt-1 text-xs text-muted dark:text-navy-100/70">
              Latest: {order.production.stages[order.production.stages.length - 1].message ?? order.production.stages[order.production.stages.length - 1].stage}
              {" · "}
              {new Date(order.production.stages[order.production.stages.length - 1].timestamp).toLocaleString()}
            </p>
          )}
        </div>
      )}
    </li>
  );
}

function productionProgress(
  job: { status: string; stages: { stage: string; timestamp: Date; message?: string | null; customerVisible: boolean }[] } | null
): { label: string; percent: number } | null {
  if (!job) return null;
  const order = ["ORDER_CONFIRMED", "ARTWORK_REVIEW", "AWAITING_CUSTOMER_APPROVAL", "IN_PRODUCTION", "QUALITY_INSPECTION", "READY_FOR_FULFILMENT", "COMPLETED"];
  const index = order.indexOf(job.status);
  if (index < 0) return { label: job.status.replace(/_/g, " "), percent: 0 };
  return {
    label: job.status.replace(/_/g, " "),
    percent: Math.round((index / (order.length - 1)) * 100),
  };
}

function DeliveryRow({ delivery }: { delivery: DashboardDelivery }) {
  const point = delivery.trackingPoints[0];
  return (
    <li className="rounded-xl border border-line p-4 dark:border-navy-800">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <p className="font-semibold text-navy-900 dark:text-white">{delivery.deliveryNo}</p>
            <Badge tone={delivery.status === "IN_TRANSIT" || delivery.status === "ARRIVED" ? "info" : "neutral"}>
              {delivery.status.replace(/_/g, " ")}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted dark:text-navy-100/70">
            {delivery.order.orderNo} · {delivery.method === "PRIME" ? "Prime Printing" : delivery.courierName ?? "Courier"}
          </p>
        </div>
        <Link href={`/track`} className="text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400">
          Track
        </Link>
      </div>
      <div className="mt-3 space-y-1 text-xs text-muted dark:text-navy-100/70">
        {delivery.driverName && <p>Driver: {delivery.driverName}{delivery.driverContact ? ` · ${delivery.driverContact}` : ""}</p>}
        {delivery.estArrivalAt && <p>Estimated arrival: {new Date(delivery.estArrivalAt).toLocaleString()}</p>}
        {point && (
          <p>
            Last update: {point.status ?? point.location ?? "In transit"} · {new Date(point.timestamp).toLocaleString()}
            {point.lat != null && point.lng != null && ` (${point.lat.toFixed(4)}, ${point.lng.toFixed(4)})`}
          </p>
        )}
        {delivery.customerMessage && <p className="text-navy-900 dark:text-white">{delivery.customerMessage}</p>}
      </div>
    </li>
  );
}

function ReorderLink({ orderNo }: { orderNo: string }) {
  return (
    <Link
      href={`/reorder/${orderNo}`}
      className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400"
      title="Reorder with current prices and availability"
    >
      <RotateCcw className="h-4 w-4" /> Reorder
    </Link>
  );
}

function Section({ title, subtitle, children, className = "" }: { title: string; subtitle?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-xl border border-line bg-card p-4 shadow-sm sm:p-6 dark:border-navy-800 dark:bg-navy-900 ${className}`}>
      <h2 className="text-lg font-semibold text-navy-900 dark:text-white">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-muted dark:text-navy-100/70">{subtitle}</p>}
      <div className="mt-2">{children}</div>
    </section>
  );
}

function StatCard({ label, value, href, icon, note }: { label: string; value: ReactNode; href?: string; icon?: ReactNode; note?: string }) {
  const inner = (
    <>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10.5px] font-medium uppercase tracking-wide text-muted dark:text-navy-100/70">{label}</p>
        {icon && <span className="text-muted dark:text-navy-100/70">{icon}</span>}
      </div>
      <p className="mt-1.5 break-words font-mono text-[17px] font-semibold tabular-nums text-navy-900 sm:text-2xl dark:text-white">{value}</p>
      {note && <p className="mt-1 text-xs text-muted dark:text-navy-100/70">{note}</p>}
    </>
  );
  return href ? (
    <Link href={href} className="block rounded-xl border border-line bg-card p-3.5 shadow-sm transition hover:shadow-md sm:p-5 dark:border-navy-800 dark:bg-navy-900">
      {inner}
    </Link>
  ) : (
    <div className="rounded-xl border border-line bg-card p-3.5 shadow-sm sm:p-5 dark:border-navy-800 dark:bg-navy-900">{inner}</div>
  );
}

function NavLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-navy-900 hover:bg-card dark:border-navy-800 dark:text-navy-100 dark:hover:bg-navy-800"
    >
      {children}
    </Link>
  );
}

function Shortcut({ href, icon, label }: { href: string; icon: ReactNode; label: string }) {
  return (
    <li>
      <Link href={href} className="flex items-center gap-2 text-muted hover:text-navy-900 dark:text-navy-100/70 dark:hover:text-white">
        {icon} {label}
      </Link>
    </li>
  );
}

function EmptyState({ message, actionHref, actionLabel }: { message: string; actionHref?: string; actionLabel?: string }) {
  return (
    <div className="mt-3 rounded-lg border border-dashed border-line p-4 text-center text-sm text-muted dark:border-navy-700 dark:text-navy-100/70">
      {message}
      {actionHref && actionLabel && (
        <>
          {" "}
          <Link href={actionHref} className="font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400">
            {actionLabel}
          </Link>
        </>
      )}
    </div>
  );
}

type BadgeTone = "neutral" | "success" | "warn" | "info" | "danger";

function Badge({ children, tone = "neutral", className = "" }: { children: ReactNode; tone?: BadgeTone; className?: string }) {
  const tones: Record<BadgeTone, string> = {
    neutral: "border-line bg-card text-muted dark:border-navy-800 dark:bg-navy-800/50 dark:text-navy-100/70",
    success: "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200",
    warn: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-200",
    info: "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-200",
    danger: "border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200",
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}

function statusTone(status: string): BadgeTone {
  switch (status) {
    case "PAID":
    case "READY":
    case "COLLECTED":
    case "DELIVERED":
      return "success";
    case "PRINTING":
    case "IN_PRODUCTION":
      return "info";
    case "ON_HOLD":
    case "PENDING_PAYMENT":
    case "CANCELLED":
      return "warn";
    default:
      return "neutral";
  }
}

function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
