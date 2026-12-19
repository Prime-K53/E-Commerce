import { db } from "@/lib/db";

export async function createInApp(
  opts: { userId?: string; customerId?: string; type: string; title: string; body: string; link?: string }
): Promise<void> {
  try {
    await db.notification.create({
      data: {
        userId: opts.userId ?? null,
        customerId: opts.customerId ?? null,
        channel: "IN_APP",
        type: opts.type,
        title: opts.title,
        body: opts.body,
        link: opts.link ?? null,
        status: "SENT",
        sentAt: new Date(),
      },
    });
  } catch {
    // notifications must never break business flows
  }
}

export async function unreadCount(userId: string): Promise<number> {
  return db.notification.count({ where: { userId, readAt: null } });
}

export async function markRead(id: string, userId: string): Promise<void> {
  await db.notification.updateMany({ where: { id, userId, readAt: null }, data: { readAt: new Date() } });
}
