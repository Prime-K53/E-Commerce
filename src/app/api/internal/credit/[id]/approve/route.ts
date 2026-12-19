import { db } from "@/lib/db";
import { serviceTokenMatches, serviceActor } from "@/lib/internal-auth";
import { approveCreditAccount } from "@/lib/credit/service";
import { audit } from "@/lib/audit";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!serviceTokenMatches(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const body = (await request.json().catch(() => null)) as { limit?: number; termsDays?: number } | null;
  const account = await db.creditAccount.findUnique({ where: { id } });
  if (!account) return Response.json({ error: "Credit account not found." }, { status: 404 });
  const limit = Number(body?.limit ?? account.limit);
  const termsDays = Number(body?.termsDays ?? account.termsDays);
  const result = await approveCreditAccount(id, { limit, termsDays, approvedBy: serviceActor() });
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 400 });
  }
  return Response.json({ ok: true });
}
