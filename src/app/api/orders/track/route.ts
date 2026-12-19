import { clientIpFromHeaders } from "@/lib/client-ip";
import { rateLimit } from "@/lib/rate-limit";
import { findOrderForTracking } from "@/lib/orders-service";

export async function GET(request: Request) {
  const ip = clientIpFromHeaders(request.headers);
  const limit = rateLimit(`track:${ip}`, 60, 60 * 60 * 1000);
  if (!limit.allowed) {
    return Response.json(
      { error: "Too many tracking requests. Please try again later." },
      { status: 429, headers: { "Retry-After": String(Math.ceil(limit.retryAfterMs / 1000)) } }
    );
  }

  const url = new URL(request.url);
  const orderNo = url.searchParams.get("orderNo") ?? "";
  const phone = url.searchParams.get("phone") ?? "";

  if (!orderNo.trim() || !phone.trim()) {
    return Response.json({ error: "Order number and phone are required." }, { status: 400 });
  }

  const order = await findOrderForTracking(orderNo, phone);
  if (!order) {
    return Response.json({ error: "No order found with those details." }, { status: 404 });
  }
  return Response.json(order);
}