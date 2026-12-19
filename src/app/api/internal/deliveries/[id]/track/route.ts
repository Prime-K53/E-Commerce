import { db } from "@/lib/db";
import { serviceTokenMatches, serviceActor } from "@/lib/internal-auth";
import { recordTrackingPoint } from "@/lib/delivery/service";
import { audit } from "@/lib/audit";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!serviceTokenMatches(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const body = (await request.json().catch(() => null)) as { lat?: number; lng?: number; location?: string; status?: string } | null;
  const result = await recordTrackingPoint(id, {
    lat: body?.lat,
    lng: body?.lng,
    location: body?.location,
    status: body?.status,
    source: "driver",
    actor: serviceActor(),
  });
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 400 });
  }
  return Response.json({ ok: true });
}
