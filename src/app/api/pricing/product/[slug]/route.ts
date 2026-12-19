import { getProductBySlug } from "@/lib/catalog";
import { priceBreakdown, priceContext } from "@/lib/customer-pricing";
import { getCustomerSession } from "@/lib/auth/session";
import { resolveSelection } from "@/lib/pricing";

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return Response.json({ error: "Product not found" }, { status: 404 });
  }
  const session = await getCustomerSession();
  const ctx = await priceContext(session?.user?.customerId ?? null);
  const url = new URL(request.url);
  const selectionRaw = url.searchParams.get("selection");
  let selection: Record<string, string> = {};
  try {
    if (selectionRaw) selection = JSON.parse(selectionRaw) as Record<string, string>;
  } catch {
    selection = {};
  }
  const quantity = Math.max(1, Number(url.searchParams.get("quantity") ?? 1) || 1);
  const resolved = resolveSelection(product, selection);
  const breakdown = await priceBreakdown(product, selection, quantity, ctx);
  return Response.json({
    slug: product.slug,
    quantity,
    unitPrice: breakdown.unitPrice,
    lineTotal: breakdown.unitPrice * quantity,
    breakdown,
    valid: Boolean(resolved),
  });
}
