import { db } from "@/lib/db";
import { getCustomerSession } from "@/lib/auth/session";

export async function GET(request: Request) {
  const session = await getCustomerSession();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const url = new URL(request.url);
  const unreadOnly = url.searchParams.get("unread") === "true";
  const notifications = await db.notification.findMany({
    where: unreadOnly ? { userId: session.user.id, readAt: null } : { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  const unread = await db.notification.count({ where: { userId: session.user.id, readAt: null } });
  return Response.json({ notifications, unread });
}
