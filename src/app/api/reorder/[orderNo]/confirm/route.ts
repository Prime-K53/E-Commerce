import { db } from "@/lib/db";
import { getCustomerSession } from "@/lib/auth/session";
import { buildReorderProposal } from "@/lib/reorder/service";
import { saveCustomerCart } from "@/lib/cart/service";

export async function POST(request: Request, { params }: { params: Promise<{ orderNo: string }> }) {
  const { orderNo } = await params;
  const session = await getCustomerSession();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const proposal = await buildReorderProposal(orderNo, session.user.customerId);
  if (!proposal.ok) {
    return Response.json({ error: proposal.error }, { status: 404 });
  }
  const unavailable = proposal.items.filter((item) => !item.available);
  if (unavailable.length > 0) {
    return Response.json({ error: "Some items are unavailable. Adjust the cart before confirming." }, { status: 400 });
  }
  const items = proposal.items
    .filter((item) => item.slug)
    .map((item) => ({
      slug: item.slug as string,
      options: item.options,
      quantity: item.quantity,
    }));
  await saveCustomerCart(session.user.customerId, session.user.branchId, items);
  return Response.json({ ok: true, items: items.length });
}
