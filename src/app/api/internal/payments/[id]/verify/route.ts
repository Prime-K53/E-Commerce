import { db } from "@/lib/db";
import { serviceTokenMatches, serviceActor } from "@/lib/internal-auth";
import { verifyPayment } from "@/lib/payments/service";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!serviceTokenMatches(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const body = (await request.json().catch(() => null)) as { providerRef?: string; how?: string } | null;
  const payment = await db.payment.findUnique({ where: { id } });
  if (!payment) return Response.json({ error: "Payment not found." }, { status: 404 });
  const result = await verifyPayment(id, {
    verifiedBy: serviceActor(),
    how: body?.how ?? "reconciliation",
    providerRef: body?.providerRef ?? undefined,
  });
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 400 });
  }
  return Response.json({ ok: true });
}
