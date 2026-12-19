import { clientIpFromHeaders } from "@/lib/client-ip";
import { rateLimit } from "@/lib/rate-limit";
import { registerIndividual, registerBusiness } from "@/lib/auth/register";

export async function POST(request: Request) {
  const ip = clientIpFromHeaders(request.headers);
  const limit = rateLimit(`register:${ip}`, 5, 60 * 60 * 1000);
  if (!limit.allowed) {
    return Response.json({ error: "Too many registration attempts. Please try again later." }, { status: 429 });
  }
  const body = await request.json().catch(() => null);
  const type = (body as { type?: string } | null)?.type;
  const result =
    type === "business" ? await registerBusiness(body) : await registerIndividual(body);
  if (!result.ok) {
    return Response.json({ error: result.error, field: result.field ?? null }, { status: 400 });
  }
  return Response.json(result, { status: 201 });
}
