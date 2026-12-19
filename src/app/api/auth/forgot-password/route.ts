import { clientIpFromHeaders } from "@/lib/client-ip";
import { rateLimit } from "@/lib/rate-limit";
import { createPasswordReset } from "@/lib/auth/password-reset";
import { emailField } from "@/lib/auth/schemas";

export async function POST(request: Request) {
  const ip = clientIpFromHeaders(request.headers);
  const limit = rateLimit(`reset:${ip}`, 5, 60 * 60 * 1000);
  if (!limit.allowed) {
    return Response.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }
  const body = await request.json().catch(() => null);
  const email = (body as { email?: string } | null)?.email;
  const parsed = emailField.safeParse(email);
  if (!parsed.success) {
    return Response.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  await createPasswordReset(parsed.data);
  return Response.json({ ok: true });
}
