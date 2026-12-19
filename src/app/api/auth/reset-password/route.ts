import { clientIpFromHeaders } from "@/lib/client-ip";
import { rateLimit } from "@/lib/rate-limit";
import { resetPassword } from "@/lib/auth/password-reset";
import { passwordField } from "@/lib/auth/schemas";

export async function POST(request: Request) {
  const ip = clientIpFromHeaders(request.headers);
  const limit = rateLimit(`resetconfirm:${ip}`, 10, 60 * 60 * 1000);
  if (!limit.allowed) {
    return Response.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }
  const body = await request.json().catch(() => null);
  const token = (body as { token?: string } | null)?.token ?? "";
  const password = (body as { password?: string } | null)?.password ?? "";
  const parsed = passwordField.safeParse(password);
  if (!parsed.success) {
    return Response.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }
  const result = await resetPassword(token, parsed.data);
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 400 });
  }
  return Response.json({ ok: true });
}
