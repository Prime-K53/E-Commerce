import { db } from "@/lib/db";
import { serviceTokenMatches, serviceActor } from "@/lib/internal-auth";
import { audit } from "@/lib/audit";
import { dispatchIntegrationEvents, getIntegrationHealth, enqueueIntegrationEvent } from "@/lib/integration/service";

export async function POST(request: Request) {
  if (!serviceTokenMatches(request)) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await request.json().catch(() => null)) as
    | { action?: string; limit?: number; entityType?: string; remoteIds?: string[]; endpoint?: string; token?: string }
    | null;

  const action = body?.action ?? "dispatch";

  if (action === "dispatch") {
    const endpoint = body?.endpoint || process.env.ERP_API_URL || "";
    const token = body?.token || process.env.ERP_API_TOKEN || "";
    if (!endpoint || !token) {
      return Response.json({ error: "ERP integration is not configured." }, { status: 503 });
    }
    const result = await dispatchIntegrationEvents({ endpoint, token }, { limit: body?.limit ?? 25 });
    await audit({ actorType: "BACKEND", actorId: serviceActor(), action: "integration.dispatch", details: JSON.stringify(result) });
    return Response.json(result);
  }

  if (action === "health") {
    const health = await getIntegrationHealth();
    return Response.json(health);
  }

  if (action === "enqueue") {
    // Accept a structured event from an ERP/webhook source for audit or replay.
    const { eventType, entityType, entityId, payload } = (body ?? {}) as Record<string, unknown>;
    if (typeof eventType !== "string" || typeof entityType !== "string" || typeof entityId !== "string") {
      return Response.json({ error: "eventType, entityType and entityId are required." }, { status: 400 });
    }
    const enqueued = await enqueueIntegrationEvent({
      eventType: eventType as Parameters<typeof enqueueIntegrationEvent>[0]["eventType"],
      entityType,
      entityId,
      payload: payload && typeof payload === "object" ? (payload as Record<string, unknown>) : undefined,
    });
    return Response.json({ enqueued });
  }

  if (action === "reconcile") {
    // Reconcile a local entity against an ERP-provided remote id listing.
    const { entityType, remoteIds } = (body ?? {}) as { entityType?: string; remoteIds?: string[] };
    if (!entityType || !Array.isArray(remoteIds)) {
      return Response.json({ error: "entityType and remoteIds (array) are required." }, { status: 400 });
    }
    // Reconcile the ERP-side ids we have recorded locally against a fresh ERP listing.
    const mappings = await db.integrationMapping.findMany({
      where: { remoteType: entityType },
      select: { remoteId: true },
    });
    const endpoint = process.env.ERP_API_URL || "";
    const token = process.env.ERP_API_TOKEN || "";
    const { reconcileEntity } = await import("@/lib/integration/service");
    const result = await reconcileEntity(
      entityType,
      remoteIds as string[],
      { endpoint, token },
      mappings.map((m) => m.remoteId)
    );
    await audit({ actorType: "BACKEND", actorId: serviceActor(), action: "integration.reconcile", entityType, details: JSON.stringify(result) });
    return Response.json(result, { status: result.ok ? 200 : 409 });
  }

  return Response.json({ error: "Unknown action." }, { status: 400 });
}

export async function GET() {
  if (!serviceTokenMatches(new Request("http://internal", { headers: { "x-service-token": process.env.ADMIN_SERVICE_TOKEN ?? "" } }))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  return Response.json(await getIntegrationHealth());
}
