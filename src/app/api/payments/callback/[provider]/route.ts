import { db } from "@/lib/db";
import { verifyPayment, failPayment } from "@/lib/payments/service";
import { getProvider } from "@/lib/payments/providers";

export async function POST(request: Request, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  const providerImpl = getProvider(provider);
  if (!providerImpl) {
    return Response.json({ error: "Unknown payment provider." }, { status: 404 });
  }
  if (!providerImpl.configured()) {
    return Response.json({ error: "Payment provider is not configured." }, { status: 501 });
  }
  const tokenEnv = `PAYMENT_CALLBACK_TOKEN_${provider.toUpperCase().replace(/-/g, "_")}`;
  const expected = process.env[tokenEnv];
  const provided = request.headers.get("x-callback-token") ?? request.headers.get("authorization")?.replace(/^Bearer /, "") ?? "";
  if (!expected || !provided || expected !== provided) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await request.json().catch(() => null)) as { reference?: string; providerRef?: string; status?: string } | null;
  const providerRef = body?.providerRef ?? body?.reference;
  if (!providerRef) {
    return Response.json({ error: "Missing provider reference." }, { status: 400 });
  }
  const payment = await db.payment.findFirst({ where: { providerRef } });
  if (!payment) {
    return Response.json({ error: "Payment not found." }, { status: 404 });
  }
  if (body?.status === "FAILED") {
    await failPayment(payment.id, "provider reported failure");
    return Response.json({ ok: true });
  }
  const result = await verifyPayment(payment.id, { verifiedBy: `callback:${provider}`, how: "provider_callback", providerRef });
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 400 });
  }
  return Response.json({ ok: true });
}
