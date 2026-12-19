import { db } from "@/lib/db";
import { serviceTokenMatches, serviceActor } from "@/lib/internal-auth";
import { audit } from "@/lib/audit";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!serviceTokenMatches(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const body = (await request.json().catch(() => null)) as { driverName?: string; driverContact?: string; vehicle?: string; estArrivalAt?: string } | null;
  const delivery = await db.delivery.findUnique({ where: { id } });
  if (!delivery) return Response.json({ error: "Delivery not found." }, { status: 404 });
  if (delivery.status !== "AWAITING_DISPATCH" && delivery.status !== "PREPARED") {
    return Response.json({ error: "Delivery cannot be dispatched from its current stage." }, { status: 400 });
  }
  await db.delivery.update({
    where: { id },
    data: {
      status: "DRIVER_ASSIGNED",
      driverName: body?.driverName ?? delivery.driverName,
      driverContact: body?.driverContact ?? delivery.driverContact,
      vehicle: body?.vehicle ?? delivery.vehicle,
      estArrivalAt: body?.estArrivalAt ? new Date(body.estArrivalAt) : delivery.estArrivalAt,
      dispatchedAt: new Date(),
      gpsActive: true,
    },
  });
  await audit({ actorType: "BACKEND", actorId: serviceActor(), action: "delivery.dispatched", entityType: "Delivery", entityId: id });
  return Response.json({ ok: true });
}
