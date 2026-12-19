import { db } from "@/lib/db";
import { serviceTokenMatches, serviceActor } from "@/lib/internal-auth";
import { audit } from "@/lib/audit";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!serviceTokenMatches(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const body = (await request.json().catch(() => null)) as { status?: string; note?: string } | null;
  const rawStatus = body?.status;
  if (!rawStatus || !["APPROVED", "REJECTED", "SUSPENDED"].includes(rawStatus)) {
    return Response.json({ error: "Invalid status." }, { status: 400 });
  }
  const status = rawStatus as "APPROVED" | "REJECTED" | "SUSPENDED";
  const customer = await db.customer.findUnique({ where: { id } });
  if (!customer || customer.type !== "business") {
    return Response.json({ error: "Business customer not found." }, { status: 404 });
  }
  const actor = serviceActor();
  const data: { status: string; statusNote?: string | null; rejectedReason?: string | null; approvedAt?: Date | null; approvedBy?: string | null } = { status };
  if (status === "APPROVED") {
    data.approvedAt = new Date();
    data.approvedBy = actor;
    data.rejectedReason = null;
  } else if (status === "REJECTED") {
    data.rejectedReason = body?.note ?? null;
    data.approvedAt = null;
    data.approvedBy = null;
  }
  await db.customer.update({ where: { id }, data });
  await audit({ actorType: "BACKEND", actorId: actor, action: `business.${status.toLowerCase()}`, entityType: "Customer", entityId: id, details: body?.note ?? undefined });
  return Response.json({ ok: true });
}
