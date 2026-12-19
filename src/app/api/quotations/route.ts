import { db } from "@/lib/db";
import { getCustomerSession } from "@/lib/auth/session";
import { submitManualQuotation } from "@/lib/quotations/service";

export async function POST(request: Request) {
  const session = await getCustomerSession();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await request.json().catch(() => null)) as {
    specs?: unknown;
    quantities?: unknown;
    message?: string;
    attachmentIds?: string[];
    branchId?: string | null;
  } | null;
  if (!body) {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  let branchOk = true;
  if (body.branchId) {
    const branch = await db.customerBranch.findUnique({ where: { id: body.branchId } });
    branchOk = Boolean(branch && branch.customerId === session.user.customerId);
  }
  if (!branchOk) {
    return Response.json({ error: "Invalid branch." }, { status: 400 });
  }
  const result = await submitManualQuotation(
    session.user.customerId,
    session.user.id,
    body.branchId ?? null,
    { specs: body.specs, quantities: body.quantities, message: body.message, attachmentIds: body.attachmentIds }
  );
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 400 });
  }
  return Response.json(result);
}
