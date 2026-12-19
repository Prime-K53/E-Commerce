import { getCustomerSession } from "@/lib/auth/session";

export async function GET() {
  const session = await getCustomerSession();
  if (!session?.user) {
    return Response.json({ authenticated: false }, { status: 401 });
  }
  return Response.json({
    authenticated: true,
    user: {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      customerId: session.user.customerId,
      branchId: session.user.branchId,
      role: session.user.roleName,
    },
  });
}
