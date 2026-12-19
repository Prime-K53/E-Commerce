import { db } from "@/lib/db";
import { getCustomerSession } from "@/lib/auth/session";
import { buildReorderProposal } from "@/lib/reorder/service";

export async function GET(request: Request, { params }: { params: Promise<{ orderNo: string }> }) {
  const { orderNo } = await params;
  const session = await getCustomerSession();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const result = await buildReorderProposal(orderNo, session.user.customerId);
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 404 });
  }
  const priceChanges = result.items.filter((item) => item.priceDifference !== 0).length;
  const unavailable = result.items.filter((item) => !item.available).length;
  return Response.json({
    orderNo: result.orderNo,
    items: result.items,
    priceChanges,
    unavailable,
    note: "Review current prices and availability before reordering.",
  });
}
