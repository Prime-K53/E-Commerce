import { db } from "@/lib/db";
import { serviceTokenMatches, serviceActor } from "@/lib/internal-auth";
import { audit } from "@/lib/audit";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!serviceTokenMatches(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const body = (await request.json().catch(() => null)) as { total?: number; validUntil?: string; message?: string } | null;
  const quotation = await db.quotation.findUnique({ where: { id } });
  if (!quotation) return Response.json({ error: "Quotation not found." }, { status: 404 });
  if (!["SUBMITTED", "UNDER_REVIEW"].includes(quotation.status)) {
    return Response.json({ error: "Quotation cannot be quoted from its current stage." }, { status: 400 });
  }
  await db.quotation.update({
    where: { id },
    data: {
      status: "QUOTED",
      total: body?.total != null ? Math.round(body.total) : quotation.total,
      validUntil: body?.validUntil ? new Date(body.validUntil) : quotation.validUntil,
      message: body?.message ?? quotation.message,
      respondedAt: new Date(),
    },
  });
  await audit({ actorType: "BACKEND", actorId: serviceActor(), action: "quotation.quoted", entityType: "Quotation", entityId: id });
  return Response.json({ ok: true });
}
