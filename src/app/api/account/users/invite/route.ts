import { db } from "@/lib/db";
import { getCustomerSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { inviteUser } from "@/lib/account-users/service";

export async function POST(request: Request) {
  const session = await getCustomerSession();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasPermission(session.user, "user.invite")) {
    return Response.json({ error: "You do not have permission to invite users." }, { status: 403 });
  }
  const body = (await request.json().catch(() => null)) as { email?: string; roleId?: string; branchId?: string | null } | null;
  if (!body?.email || !body?.roleId) {
    return Response.json({ error: "Email and role are required." }, { status: 400 });
  }
  const role = await db.role.findUnique({ where: { id: body.roleId } });
  if (!role) {
    return Response.json({ error: "Invalid role." }, { status: 400 });
  }
  const result = await inviteUser(session.user.id, session.user.customerId, {
    email: body.email,
    roleId: body.roleId,
    branchId: body.branchId ?? null,
  });
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 400 });
  }
  return Response.json({ ok: true });
}
