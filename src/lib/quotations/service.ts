import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { priceBreakdown, priceContext } from "@/lib/customer-pricing";
import { getProductBySlug } from "@/lib/catalog";
import { resolveSelection } from "@/lib/pricing";

export const QUOTATION_STATUSES = [
  "DRAFT",
  "SUBMITTED",
  "UNDER_REVIEW",
  "QUOTED",
  "AWAITING_CUSTOMER_RESPONSE",
  "ACCEPTED",
  "DECLINED",
  "EXPIRED",
  "CONVERTED_TO_ORDER",
] as const;

export type QuotationStatus = (typeof QUOTATION_STATUSES)[number];

async function nextQuotationNo(): Promise<string> {
  await db.counter.upsert({ where: { name: "quotationNo" }, create: { name: "quotationNo", value: 0 }, update: {} });
  const updated = await db.counter.update({ where: { name: "quotationNo" }, data: { value: { increment: 1 } } });
  return `QTN-${String(updated.value).padStart(5, "0")}`;
}

export type AutoQuoteItem = { slug: string; options: Record<string, string>; quantity: number };

export async function calculateAutoQuotation(
  customerId: string | null,
  items: AutoQuoteItem[]
): Promise<{ ok: true; items: { productName: string; unitPrice: number; quantity: number; lineTotal: number }[]; total: number } | { ok: false; error: string }> {
  const ctx = await priceContext(customerId);
  let total = 0;
  const rows = [];
  for (const item of items) {
    const product = await getProductBySlug(item.slug);
    if (!product) return { ok: false, error: `Product not found: ${item.slug}` };
    const resolved = resolveSelection(product, item.options);
    if (!resolved) return { ok: false, error: `Missing required options for ${product.slug}` };
    const breakdown = await priceBreakdown(product, item.options, item.quantity, ctx);
    const lineTotal = breakdown.unitPrice * item.quantity;
    total += lineTotal;
    rows.push({
      productName: product.nameEn,
      unitPrice: breakdown.unitPrice,
      quantity: item.quantity,
      lineTotal,
    });
  }
  return { ok: true, items: rows, total };
}

export async function submitManualQuotation(
  customerId: string,
  userId: string | null,
  branchId: string | null,
  input: { specs?: unknown; quantities?: unknown; message?: string; attachmentIds?: string[] }
): Promise<{ ok: true; quotationNo: string } | { ok: false; error: string }> {
  try {
    const quotationNo = await nextQuotationNo();
    const quotation = await db.quotation.create({
      data: {
        quotationNo,
        customerId,
        branchId,
        requestedBy: userId,
        type: "MANUAL",
        status: "SUBMITTED",
        specs: input.specs ? JSON.stringify(input.specs) : null,
        quantities: input.quantities ? JSON.stringify(input.quantities) : null,
        message: input.message ?? null,
      },
    });
    if (input.attachmentIds?.length) {
      await db.quotationAttachment.createMany({
        data: input.attachmentIds.map((fileId) => ({ quotationId: quotation.id, fileId })),
      });
    }
    await audit({ actorType: "CUSTOMER_USER", actorId: userId ?? undefined, action: "quotation.submitted", entityType: "Quotation", entityId: quotation.id });
    return { ok: true, quotationNo };
  } catch {
    return { ok: false, error: "Could not submit your quotation request." };
  }
}
