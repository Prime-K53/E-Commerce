import { db } from "@/lib/db";
import { serviceTokenMatches, serviceActor } from "@/lib/internal-auth";
import { confirmDelivery } from "@/lib/delivery/service";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!serviceTokenMatches(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const body = (await request.json().catch(() => null)) as { recipientName?: string; signaturePath?: string; photoPath?: string; method?: string } | null;
  const result = await confirmDelivery(id, {
    recipientName: body?.recipientName,
    signaturePath: body?.signaturePath,
    photoPath: body?.photoPath,
    method: body?.method,
    confirmedBy: serviceActor(),
  });
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 400 });
  }
  return Response.json({ ok: true });
}
