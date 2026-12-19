import { beforeEach } from "vitest";
import { db } from "@/lib/db";

beforeEach(async () => {
  await db.idempotencyKey.deleteMany();
  await db.adminAudit.deleteMany();
  await db.orderEvent.deleteMany();
  await db.orderItem.deleteMany();
  await db.order.deleteMany();
  await db.counter.upsert({
    where: { name: "orderNo" },
    create: { name: "orderNo", value: 0 },
    update: { value: 0 },
  });
});