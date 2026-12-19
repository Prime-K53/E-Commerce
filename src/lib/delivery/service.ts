import { db } from "@/lib/db";
import { audit } from "@/lib/audit";

const ACTIVE_TRACKING = ["DRIVER_ASSIGNED", "IN_TRANSIT", "ARRIVED"];
const TERMINAL = ["DELIVERED", "FAILED"];

export async function requireActiveTracking(deliveryId: string): Promise<{ ok: boolean; error?: string }> {
  const delivery = await db.delivery.findUnique({ where: { id: deliveryId } });
  if (!delivery) return { ok: false, error: "Delivery not found." };
  if (!delivery.gpsActive) return { ok: false, error: "GPS tracking is not active for this delivery." };
  if (!ACTIVE_TRACKING.includes(delivery.status)) {
    return { ok: false, error: "Tracking is only active while the delivery is assigned and in transit." };
  }
  return { ok: true };
}

export async function recordTrackingPoint(
  deliveryId: string,
  opts: { lat?: number; lng?: number; location?: string; status?: string; source?: string; actor: string }
): Promise<{ ok: boolean; error?: string }> {
  const active = await requireActiveTracking(deliveryId);
  if (!active.ok) return active;
  await db.deliveryTrackingPoint.create({
    data: {
      deliveryId,
      status: opts.status ?? null,
      location: opts.location ?? null,
      lat: opts.lat ?? null,
      lng: opts.lng ?? null,
      source: opts.source ?? "driver",
      timestamp: new Date(),
    },
  });
  await audit({ actorType: "BACKEND", actorId: opts.actor, action: "delivery.tracking", entityType: "Delivery", entityId: deliveryId });
  return { ok: true };
}

export async function confirmDelivery(
  deliveryId: string,
  opts: { recipientName?: string; signaturePath?: string; photoPath?: string; method?: string; confirmedBy: string }
): Promise<{ ok: boolean; error?: string }> {
  const delivery = await db.delivery.findUnique({ where: { id: deliveryId } });
  if (!delivery) return { ok: false, error: "Delivery not found." };
  if (TERMINAL.includes(delivery.status)) {
    return { ok: false, error: "Delivery is already completed or failed." };
  }
  await db.$transaction([
    db.delivery.update({
      where: { id: deliveryId },
      data: { status: "DELIVERED", deliveredAt: new Date(), recipientName: opts.recipientName ?? null, gpsActive: false },
    }),
    db.deliveryProof.upsert({
      where: { deliveryId },
      create: {
        deliveryId,
        recipientName: opts.recipientName ?? null,
        signaturePath: opts.signaturePath ?? null,
        photoPath: opts.photoPath ?? null,
        method: opts.method ?? "recipient",
        confirmedAt: new Date(),
        confirmedBy: opts.confirmedBy,
      },
      update: {
        recipientName: opts.recipientName ?? null,
        signaturePath: opts.signaturePath ?? null,
        photoPath: opts.photoPath ?? null,
        method: opts.method ?? "recipient",
        confirmedAt: new Date(),
        confirmedBy: opts.confirmedBy,
      },
    }),
  ]);
  // GPS tracking stops when the delivery completes: gpsActive=false and terminal status refuse new points
  await audit({ actorType: "BACKEND", actorId: opts.confirmedBy, action: "delivery.confirmed", entityType: "Delivery", entityId: deliveryId });
  return { ok: true };
}
