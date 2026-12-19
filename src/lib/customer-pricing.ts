import { db } from "@/lib/db";
import type { ProductWithOptions, Selection } from "./pricing";
import { resolveSelection } from "./pricing";

export type PriceContext = {
  customerId?: string | null;
  categoryId?: string | null;
  businessApproved?: boolean;
};

export async function priceContext(customerId?: string | null): Promise<PriceContext> {
  if (!customerId) return {};
  const customer = await db.customer.findUnique({ where: { id: customerId } });
  if (!customer) return {};
  return {
    customerId: customer.id,
    categoryId: customer.categoryId,
    businessApproved: customer.type !== "business" || customer.status === "APPROVED",
  };
}

export type PriceBreakdown = {
  unitPrice: number;
  baseUnit: number;
  optionDeltas: number;
  tier: { minQuantity: number; unitPrice: number } | null;
  promo: { label: string; price: number | null; discountPercent: number | null } | null;
};

async function retailCategoryId(): Promise<string | null> {
  const retail = await db.customerCategory.findUnique({ where: { key: "retail" } });
  return retail?.id ?? null;
}

async function listItem(productId: string, categoryId: string) {
  const list = await db.priceList.findFirst({
    where: { customerCategoryId: categoryId, active: true, isDefault: true },
  });
  if (!list) return null;
  const item = await db.priceListItem.findFirst({
    where: { priceListId: list.id, productId },
    include: { tiers: { orderBy: { minQuantity: "asc" } } },
  });
  return item ? { item, list } : null;
}

async function activePromos(productId: string) {
  const now = new Date();
  const rows = await db.promotion.findMany({
    where: { active: true, startDate: { lte: now }, endDate: { gte: now } },
  });
  return rows.filter((p) => !p.productId || p.productId === productId);
}

/**
 * Server-side pricing for a product under a customer context.
 * Guests and unapproved businesses receive retail pricing; privileged
 * business prices are never exposed before approval.
 */
export async function priceBreakdown(
  product: ProductWithOptions,
  selection: Selection,
  quantity: number,
  ctx: PriceContext
): Promise<PriceBreakdown> {
  const resolved = resolveSelection(product, selection);
  const optionDeltas = resolved ? resolved.values.reduce((sum, v) => sum + v.priceDelta, 0) : 0;
  const retailId = await retailCategoryId();

  let categoryId = ctx.categoryId ?? retailId;
  const allowPrivileged = Boolean(ctx.businessApproved);

  if (!allowPrivileged && retailId && categoryId !== retailId) {
    categoryId = retailId; // unapproved business sees retail only
  }

  let baseUnit = product.basePrice;
  let tier: { minQuantity: number; unitPrice: number } | null = null;
  let listId: string | null = null;

  if (categoryId) {
    const found = await listItem(product.id, categoryId);
    if (found) {
      baseUnit = found.item.unitPrice;
      listId = found.list.id;
      const applicable = found.item.tiers.filter((t) => quantity >= t.minQuantity);
      if (applicable.length > 0) {
        const best = applicable[applicable.length - 1];
        tier = { minQuantity: best.minQuantity, unitPrice: best.unitPrice };
      }
    }
  }

  if (allowPrivileged && ctx.customerId) {
    const override = await db.customerPriceOverride.findFirst({
      where: { customerId: ctx.customerId, productId: product.id, validUntil: { gt: new Date() } },
    });
    if (override) {
      baseUnit = override.unitPrice;
      tier = null;
    }
  }

  let unitPrice = baseUnit + optionDeltas;
  let promo: PriceBreakdown["promo"] = null;

  const promos = await activePromos(product.id);
  const matching = promos.find(
    (p) =>
      (!p.customerCategoryId || p.customerCategoryId === categoryId) &&
      (!p.priceListId || p.priceListId === listId)
  );
  if (matching) {
    promo = { label: matching.label, price: matching.price, discountPercent: matching.discountPercent };
    if (matching.price != null) unitPrice = matching.price + optionDeltas;
    else if (matching.discountPercent != null) {
      unitPrice = Math.round((unitPrice * (100 - matching.discountPercent)) / 100);
    }
  }

  if (tier) unitPrice = tier.unitPrice + optionDeltas;

  return { unitPrice, baseUnit, optionDeltas, tier, promo };
}

export async function lineTotal(
  product: ProductWithOptions,
  selection: Selection,
  quantity: number,
  ctx: PriceContext
): Promise<number> {
  const breakdown = await priceBreakdown(product, selection, quantity, ctx);
  return breakdown.unitPrice * quantity;
}
