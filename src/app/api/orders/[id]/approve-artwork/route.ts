import { getCustomerSession } from "@/lib/auth/session";
import { customerArtworkApproval } from "@/lib/production/service";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getCustomerSession();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await request.json().catch(() => null)) as { note?: string } | null;
  const result = await customerArtworkApproval(id, session.user.id, body?.note);
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 403 });
  }
  return Response.json({ ok: true });
}
