import { db } from "@/lib/db";
import { priceBreakdown, priceContext } from "@/lib/customer-pricing";
import { resolveSelection } from "@/lib/pricing";
import { getProductById } from "@/lib/catalog";

export type ReorderProposalItem = {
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

export async function buildReorderProposal(
  orderNo: string,
  customerId: string
): Promise<{ ok: true; items: ReorderProposalItem[]; orderNo: string } | { ok: false; error: string }> {
  const order = await db.order.findFirst({
    where: { orderNo: orderNo.trim().toUpperCase(), customerId },
    include: { items: true },
  });
  if (!order) return { ok: false, error: "Order not found." };
  const ctx = await priceContext(customerId);
  const items: ReorderProposalItem[] = [];
  for (const item of order.items) {
    let options: Record<string, string> = {};
    try {
      options = item.optionsJson ? JSON.parse(item.optionsJson) : {};
    } catch {
      options = {};
    }
    const product = item.productId ? await getProductById(item.productId) : null;
    let currentUnitPrice: number | null = null;
    let available = true;
    let discontinued = false;
    let stockAvailable: number | null = null;
    if (product) {
      const resolved = resolveSelection(product, options);
      if (resolved) {
        const breakdown = await priceBreakdown(product, options, item.quantity, ctx);
        currentUnitPrice = breakdown.unitPrice;
      }
      const records = await db.inventoryRecord.aggregate({
        where: { productId: product.id },
        _sum: { quantityOnHand: true, reserved: true },
      });
      const count = await db.inventoryRecord.count({ where: { productId: product.id } });
      if (count > 0) {
        stockAvailable = (records._sum.quantityOnHand ?? 0) - (records._sum.reserved ?? 0);
        available = (stockAvailable ?? 0) >= item.quantity;
      }
    } else {
      discontinued = true;
      available = false;
    }
    items.push({
      originalProductName: item.productName,
      slug: product?.slug ?? null,
      options,
      quantity: item.quantity,
      originalUnitPrice: item.unitPrice,
      currentUnitPrice,
      priceDifference: currentUnitPrice != null ? currentUnitPrice - item.unitPrice : 0,
      available,
      discontinued,
      requestedQuantityAvailable: available,
      stockAvailable,
    });
  }
  return { ok: true, items, orderNo: order.orderNo };
}
