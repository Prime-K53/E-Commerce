import { clientIpFromHeaders } from "@/lib/client-ip";
import { rateLimit } from "@/lib/rate-limit";
import { loginCustomer } from "@/lib/auth/login";

export async function POST(request: Request) {
  const ip = clientIpFromHeaders(request.headers);
  const limit = rateLimit(`login:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return Response.json({ error: "Too many sign-in attempts. Please try again later." }, { status: 429 });
  }
  const body = await request.json().catch(() => null);
  const result = await loginCustomer(body);
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 401 });
  }
  return Response.json({ ok: true });
}
