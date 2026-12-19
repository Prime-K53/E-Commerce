import { clientIpFromHeaders } from "@/lib/client-ip";
import { rateLimit } from "@/lib/rate-limit";
import { createOrder } from "@/lib/orders-service";
import { getCustomerSession } from "@/lib/auth/session";

export async function POST(request: Request) {
  const ip = clientIpFromHeaders(request.headers);
  const limit = rateLimit(`orders:${ip}`, 50, 60 * 60 * 1000);
  if (!limit.allowed) {
    return Response.json(
      { error: "Too many orders. Please try again later." },
      { status: 429, headers: { "Retry-After": String(Math.ceil(limit.retryAfterMs / 1000)) } }
    );
  }

  const body = await request.json().catch(() => null);
  const idempotencyKey = request.headers.get("idempotency-key") ?? undefined;
  const session = await getCustomerSession();
  let branchId: string | null | undefined;
  try {
    branchId = (body as { branchId?: string | null } | null)?.branchId ?? null;
  } catch {
    branchId = null;
  }
  const ctx = session?.user
    ? { customerId: session.user.customerId, branchId: branchId ?? null, userId: session.user.id }
    : undefined;
  const result = await createOrder(body, idempotencyKey, ctx);

  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 400 });
  }
  return Response.json({ orderNo: result.orderNo, total: result.total }, { status: 201 });
}