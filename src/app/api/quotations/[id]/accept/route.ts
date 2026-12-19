import { db } from "@/lib/db";
import { getCustomerSession } from "@/lib/auth/session";
import { audit } from "@/lib/audit";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getCustomerSession();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const quotation = await db.quotation.findUnique({ where: { id } });
  if (!quotation || quotation.customerId !== session.user.customerId) {
    return Response.json({ error: "Quotation not found." }, { status: 404 });
  }
  if (quotation.status !== "QUOTED" && quotation.status !== "AWAITING_CUSTOMER_RESPONSE") {
    return Response.json({ error: "This quotation cannot be accepted." }, { status: 400 });
  }
  const body = (await request.json().catch(() => null)) as { note?: string } | null;
  await db.quotation.update({
    where: { id },
    data: { status: "ACCEPTED", acceptedAt: new Date(), respondedAt: new Date(), message: body?.note ?? quotation.message },
  });
  await audit({ actorType: "CUSTOMER_USER", actorId: session.user.id, action: "quotation.accepted", entityType: "Quotation", entityId: id });
  return Response.json({ ok: true });
}
