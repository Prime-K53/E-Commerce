import { createHash } from "node:crypto";
import { access } from "node:fs/promises";
import path from "node:path";
import { db } from "./db";
import { makeOrderNo, ORDER_STATUSES, STATUS_META, type OrderStatus } from "./orders";
import { normalizeMwPhone } from "./whatsapp";
import { priceFor, resolveSelection, type ProductWithOptions } from "./pricing";
import { priceBreakdown, priceContext } from "./customer-pricing";
import { createOrderSchema, type CreateOrderInput } from "./validation";
import { isSafeArtworkPath } from "./order-files";
import { inspectArtwork } from "./preflight";
import { notifyOrderCreated } from "./notifications";
import { createInApp } from "@/lib/notifications/service";
import { emitOrderCreated } from "@/lib/integration/emit";
import type { Prisma, OrderItem, Order } from "@prisma/client";

export type PublicOrderItem = {
  id: string;
  productName: string;
  optionsLabel: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  artworkName: string | null;
  artworkPath: string | null;
  designPreview: string | null;
  prepressWarnings: string | null;
};

export type PublicOrder = {
  orderNo: string;
  status: OrderStatus;
  statusLabel: { en: string; ny: string };
  subtotal: number;
  deliveryFee: number;
  total: number;
  fulfilment: string;
  address: string | null;
  paymentMethod: string | null;
  paymentRef: string | null;
  items: PublicOrderItem[];
  events: { status: OrderStatus; label: string; createdAt: string; note: string | null }[];
  createdAt: string;
  name: string;
  phone: string;
  language: string;
  onHold: boolean;
  onHoldReason: string | null;
};

export type CreateOrderResult =
  | { ok: true; orderNo: string; total: number }
  | { ok: false; error: string };

type Tx = Prisma.TransactionClient;

async function nextOrderNo(tx: Tx): Promise<string> {
  await tx.counter.upsert({
    where: { name: "orderNo" },
    create: { name: "orderNo", value: 0 },
    update: {},
  });

  const counter = await tx.counter.findUnique({ where: { name: "orderNo" } });
  const rows = await tx.$queryRaw<{ max: number | null }[]>`
    SELECT CAST(SUBSTR("orderNo", 4) AS INTEGER) AS max
    FROM "Order"
    ORDER BY max DESC
    LIMIT 1
  `;
  const highest = Number(rows[0]?.max ?? 0);

  if ((counter?.value ?? 0) < highest) {
    await tx.counter.update({ where: { name: "orderNo" }, data: { value: highest } });
  }

  const updated = await tx.counter.update({
    where: { name: "orderNo" },
    data: { value: { increment: 1 } },
  });
  return makeOrderNo(updated.value);
}

function labelsFromJson(json: string | null, lang: "en" | "ny"): string {
  if (!json) return "";
  try {
    const parsed = JSON.parse(json) as { key: string; labelEn: string; labelNy: string }[];
    return parsed.map((o) => (lang === "ny" ? o.labelNy : o.labelEn)).join(" · ");
  } catch {
    return "";
  }
}

type OrderWithEvents = Order & {
  events: { id: string; status: string; note: string | null; createdAt: Date }[];
};

function toPublicOrder(order: OrderWithEvents, items: OrderItem[], lang: "en" | "ny"): PublicOrder {
  return {
    orderNo: order.orderNo,
    status: order.status as OrderStatus,
    statusLabel: STATUS_META[order.status as OrderStatus] ?? { en: order.status, ny: order.status },
    subtotal: order.subtotal,
    deliveryFee: order.deliveryFee,
    total: order.total,
    fulfilment: order.fulfilment,
    address: order.address,
    paymentMethod: order.paymentMethod,
    paymentRef: order.paymentRef,
    items: items.map((item) => ({
      id: item.id,
      productName: item.productName,
      optionsLabel: labelsFromJson(item.optionsJson, lang),
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      lineTotal: item.lineTotal,
      artworkName: item.artworkName,
      artworkPath: item.artworkPath,
      designPreview: item.designPreview,
      prepressWarnings: item.prepressWarnings,
    })),
    events: order.events.map((event) => ({
      status: event.status as OrderStatus,
      label: STATUS_META[event.status as OrderStatus]?.en ?? event.status,
      createdAt: event.createdAt.toISOString(),
      note: event.note,
    })),
    createdAt: order.createdAt.toISOString(),
    name: order.name,
    phone: order.phone,
    language: order.language,
    onHold: order.onHold,
    onHoldReason: order.onHoldReason,
  };
}

export async function createOrder(
  raw: unknown,
  idempotencyKey?: string,
  ctx?: { customerId?: string; branchId?: string | null; userId?: string }
): Promise<CreateOrderResult> {
  const parsed = createOrderSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid order details" };
  }
  const input = parsed.data;

  // Customer context (authenticated orders): pricing, branch and credit come from the server-side session.
  const customerCtx = ctx?.customerId
    ? await priceContext(ctx.customerId)
    : { customerId: undefined, categoryId: undefined, businessApproved: false };
  const branchId = ctx?.branchId ?? null;
  if (branchId) {
    const branch = await db.customerBranch.findUnique({ where: { id: branchId } });
    if (!branch || branch.customerId !== ctx?.customerId) {
      return { ok: false, error: "Invalid branch." };
    }
  }
  if (customerCtx.businessApproved === false && ctx?.customerId) {
    const customer = await db.customer.findUnique({ where: { id: ctx.customerId } });
    if (customer?.type === "business") {
      return { ok: false, error: "Your business account must be approved before ordering." };
    }
  }

  for (const item of input.items) {
    for (const value of [item.artworkPath, item.designPreview]) {
      if (!value || value.startsWith("data:")) continue;
      if (!isSafeArtworkPath(value)) {
        return { ok: false, error: "Invalid file reference." };
      }
      try {
        // Uploads are stored privately in data/storage/artwork and served only
        // through the authenticated artwork route.
        await access(path.join(process.cwd(), "data", "storage", "artwork", path.basename(value)));
      } catch {
        return { ok: false, error: "A print file could not be found. Please re-upload it." };
      }
    }
  }

  const key = idempotencyKey?.trim() || undefined;
  if (key && (key.length < 8 || key.length > 200)) {
    return { ok: false, error: "Invalid request key." };
  }
  const requestHash = key ? createHash("sha256").update(JSON.stringify(input)).digest("hex") : null;

  if (key && requestHash) {
    const existing = await db.idempotencyKey.findUnique({ where: { key } });
    if (existing) {
      if (existing.requestHash !== requestHash) {
        return { ok: false, error: "This request conflicts with a previous one." };
      }
      return { ok: true, orderNo: existing.orderNo, total: existing.orderTotal };
    }
  }

  try {
    const result = await db.$transaction(async (tx) => {
      const slugs = [...new Set(input.items.map((i) => i.slug))];
      const products = await tx.product.findMany({
        where: { slug: { in: slugs } },
        include: {
          optionGroups: {
            orderBy: { sortOrder: "asc" },
            include: { values: { orderBy: { sortOrder: "asc" } } },
          },
        },
      });
      const bySlug = new Map(products.map((p) => [p.slug, p as ProductWithOptions]));

      // Inventory validation when stock records exist
      for (const entry of input.items) {
        const product = bySlug.get(entry.slug);
        if (!product) continue;
        const records = await tx.inventoryRecord.aggregate({
          where: { productId: product.id },
          _sum: { quantityOnHand: true, reserved: true },
        });
        const onHand = records._sum.quantityOnHand ?? 0;
        const reserved = records._sum.reserved ?? 0;
        const available = onHand - reserved;
        const anyRecord = await tx.inventoryRecord.count({ where: { productId: product.id } });
        if (anyRecord > 0 && available < entry.quantity) {
          throw new Error(`Insufficient stock for ${product.slug}: ${available} available`);
        }
      }

      let subtotal = 0;
      const itemData = await Promise.all(
        input.items.map(async (entry) => {
          const product = bySlug.get(entry.slug);
          if (!product || !product.isActive) {
            throw new Error(`Product unavailable: ${entry.slug}`);
          }
          const resolved = resolveSelection(product, entry.options);
          if (!resolved) throw new Error(`Missing required option: ${product.slug}`);
          let unitPrice: number;
          if (customerCtx.customerId) {
            const breakdown = await priceBreakdown(product, entry.options, entry.quantity, customerCtx);
            unitPrice = breakdown.unitPrice;
          } else {
            unitPrice = priceFor(product, entry.options);
          }
          const lineTotal = unitPrice * entry.quantity;
          if (entry.quantity < (product.minOrderQty ?? 1)) {
            throw new Error(`Minimum order quantity for ${product.slug} is ${product.minOrderQty}`);
          }

          const optionsJson = JSON.stringify(
            product.optionGroups.map((group) => {
              const value = resolved.values.find((v) => v.groupId === group.id);
              return value
                ? { key: group.key, labelEn: value.labelEn, labelNy: value.labelNy }
                : null;
            }).filter(Boolean)
          );

          subtotal += lineTotal;

          const warnings: string[] = [];
          if (entry.artworkPath) {
            warnings.push(
              ...(await inspectArtwork(
                path.join(process.cwd(), "data", "storage", "artwork", path.basename(entry.artworkPath)),
                product.canvasWidthMm,
                product.canvasHeightMm
              ))
            );
          } else if (entry.designJson) {
            warnings.push(
              "Online design: export a print-ready PDF or high-resolution PNG before printing."
            );
          }

          return {
            productId: product.id,
            productName: product.nameEn,
            optionsJson,
            unitPrice,
            quantity: entry.quantity,
            lineTotal,
            artworkPath: entry.artworkPath ?? null,
            artworkName: entry.artworkName ?? null,
            designJson: entry.designJson ?? null,
            designPreview: entry.designPreview ?? null,
            prepressWarnings: warnings.join(" | ") || null,
          };
        })
      );

      const settingsRows = await tx.setting.findMany({
        where: { key: { in: ["delivery.fee", "delivery.freeAbove"] } },
      });
      const deliveryFeeSetting = Number(settingsRows.find((r) => r.key === "delivery.fee")?.value ?? 0) || 0;
      const freeAbove =
        Number(settingsRows.find((r) => r.key === "delivery.freeAbove")?.value ?? 0) || 0;
      const deliveryFee =
        input.fulfilment === "delivery" &&
        deliveryFeeSetting > 0 &&
        !(freeAbove > 0 && subtotal >= freeAbove)
          ? deliveryFeeSetting
          : 0;
      const total = subtotal + deliveryFee;
      const orderNo = key ? await nextOrderNo(tx) : makeOrderNo((await tx.order.count()) + 1);

      // Credit purchases: charge the approved credit facility inside the same transaction
      if (input.paymentMethod === "credit" || input.paymentMethod === "pay_later") {
        const branchId = ctx?.branchId ?? null;
        let creditAccountId: string | null = null;
        if (branchId) {
          const branch = await tx.customerBranch.findUnique({ where: { id: branchId } });
          creditAccountId = branch?.creditAccountId ?? null;
        }
        if (!creditAccountId && ctx?.customerId) {
          const account = await tx.creditAccount.findFirst({ where: { customerId: ctx.customerId } });
          creditAccountId = account?.id ?? null;
        }
        if (!creditAccountId) throw new Error("No credit facility is available for this account.");
        const account = await tx.creditAccount.findUnique({ where: { id: creditAccountId } });
        if (!account || account.status !== "APPROVED") throw new Error("Credit facility is not approved.");
        const last = await tx.creditTransaction.findFirst({
          where: { creditAccountId },
          orderBy: { createdAt: "desc" },
        });
        const balance = last?.balanceAfter ?? 0;
        const available = Math.max(0, account.limit - Math.max(0, balance));
        if (total > available) throw new Error("Order exceeds available credit.");
        await tx.creditTransaction.create({
          data: {
            creditAccountId,
            type: "CHARGE",
            amount: total,
            balanceAfter: balance + total,
            reference: orderNo,
            actor: "checkout",
            note: `Credit purchase ${orderNo}`,
          },
        });
      }

      const order = await tx.order.create({
        data: {
          orderNo,
          status: "PENDING_PAYMENT",
          name: input.name,
          phone: input.phone,
          email: input.email,
          language: input.language,
          customerId: ctx?.customerId ?? null,
          customerBranchId: branchId,
          fulfilment: input.fulfilment,
          address: input.address ?? null,
          courierName: input.courierName ?? null,
          notes: input.notes ?? null,
          paymentMethod: input.paymentMethod,
          subtotal,
          deliveryFee,
          total,
          items: { create: itemData },
        },
        include: { items: true },
      });

      await tx.orderEvent.create({
        data: { orderId: order.id, status: "PENDING_PAYMENT", note: "Order placed online" },
      });

      // Reserve stock for products with inventory records (allocated across locations)
      for (const entry of input.items) {
        const product = bySlug.get(entry.slug);
        if (!product) continue;
        const records = await tx.inventoryRecord.findMany({
          where: { productId: product.id },
          orderBy: { createdAt: "asc" },
        });
        if (records.length === 0) continue;
        let remaining = entry.quantity;
        for (const record of records) {
          if (remaining <= 0) break;
          const free = Math.max(0, record.quantityOnHand - record.reserved);
          const take = Math.min(free, remaining);
          if (take <= 0) continue;
          await tx.inventoryRecord.update({
            where: { id: record.id },
            data: { reserved: { increment: take } },
          });
          remaining -= take;
        }
      }

      if (key && requestHash) {
        await tx.idempotencyKey.create({
          data: {
            key,
            requestHash,
            orderNo: order.orderNo,
            orderTotal: order.total,
          },
        });
      }

      return order;
    });

    const created = await db.order.findUnique({
      where: { orderNo: result.orderNo },
      include: { items: true },
    });
    if (created) void notifyOrderCreated(created).catch(() => {});
    if (created?.customerId) {
      void createInApp({
        customerId: created.customerId,
        type: "order.confirmed",
        title: "Order confirmed",
        body: `Your order ${created.orderNo} has been confirmed.`,
        link: `/order/${created.orderNo}`,
      }).catch(() => {});
    }
    if (created) {
      // Persist the ERP event before returning (fast local enqueue; ERP dispatch
      // stays async and retried). A failure here never blocks the customer.
      try {
        await emitOrderCreated({
          id: created.id,
          orderNo: created.orderNo,
          total: created.total,
          customerId: created.customerId,
          branchId: created.customerBranchId,
        });
      } catch {
        // integration queueing must never break order creation
      }
    }

    return { ok: true, orderNo: result.orderNo, total: result.total };
  } catch (error) {
    const failure = error as { code?: string; message?: string };
    const message = failure.message ?? "";

    if (key && requestHash && failure.code === "P2002") {
      const existing = await db.idempotencyKey.findUnique({ where: { key } });
      if (existing) {
        if (existing.requestHash !== requestHash) {
          return { ok: false, error: "This request conflicts with a previous one." };
        }
        return { ok: true, orderNo: existing.orderNo, total: existing.orderTotal };
      }
    }

    if (
      message.startsWith("Product unavailable:") ||
      message.startsWith("Missing required option:")
    ) {
      return { ok: false, error: message };
    }
    return { ok: false, error: "We could not take your order. Please try again or message us on WhatsApp." };
  }
}

export async function findOrderForTracking(
  orderNo: string,
  phone: string
): Promise<PublicOrder | null> {
  const normalized = normalizeMwPhone(phone);
  if (!normalized) return null;

  const order = await db.order.findUnique({
    where: { orderNo: orderNo.trim().toUpperCase() },
    include: { items: true, events: { orderBy: { createdAt: "asc" } } },
  });
  if (!order) return null;
  if (normalizeMwPhone(order.phone) !== normalized) return null;

  return toPublicOrder(order, order.items, order.language === "ny" ? "ny" : "en");
}

export async function getOrderById(orderId: string) {
  return db.order.findUnique({
    where: { id: orderId },
    include: { items: true, events: { orderBy: { createdAt: "asc" } } },
  });
}

export async function getOrderByNo(orderNo: string) {
  return db.order.findUnique({
    where: { orderNo: orderNo.trim().toUpperCase() },
    include: { items: true, events: { orderBy: { createdAt: "asc" } } },
  });
}

export async function listOrders(options: {
  status?: string;
  q?: string;
  skip?: number;
  take?: number;
} = {}) {
  const { status, q, skip = 0, take = 25 } = options;
  const where: Prisma.OrderWhereInput = {};

  if (status && status !== "ALL") where.status = status;
  if (q?.trim()) {
    const term = q.trim();
    where.OR = [
      { orderNo: { contains: term } },
      { name: { contains: term } },
      { phone: { contains: term } },
      { email: { contains: term } },
    ];
  }

  const [orders, total] = await Promise.all([
    db.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take,
      include: { items: true, events: { orderBy: { createdAt: "asc" } } },
    }),
    db.order.count({ where }),
  ]);

  return { orders, total };
}

export function isKnownStatus(status: string): status is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(status);
}