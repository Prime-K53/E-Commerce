import { destroyCustomerSession } from "@/lib/auth/session";

export async function POST() {
  await destroyCustomerSession();
  return Response.json({ ok: true });
}
