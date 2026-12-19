import { clientIpFromHeaders } from "@/lib/client-ip";
import { rateLimit } from "@/lib/rate-limit";
import { getActiveProducts } from "@/lib/catalog";

/**
 * Public catalogue for storefront clients (e.g. the Vite app during the
 * strangler migration): active products with option groups/values incl. IDs,
 * so clients can build server-compatible selections and display prices.
 */
export async function GET(request: Request) {
  const ip = clientIpFromHeaders(request.headers);
  const limit = rateLimit(`products:${ip}`, 300, 60 * 60 * 1000);
  if (!limit.allowed) {
    return Response.json(
      { error: "Too many requests. Please try again later." },
      { status: 429, headers: { "Retry-After": String(Math.ceil(limit.retryAfterMs / 1000)) } },
    );
  }

  const products = await getActiveProducts();
  return Response.json({ products }, { headers: { "Cache-Control": "public, max-age=60" } });
}
