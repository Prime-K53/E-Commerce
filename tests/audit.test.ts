import { describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import { logAdminAction } from "@/lib/audit";

describe("admin audit", () => {
  it("writes audit entries", async () => {
    await logAdminAction("test.action", "details", "Test", "1");
    const entry = await db.adminAudit.findFirst({
      where: { action: "test.action" },
      orderBy: { createdAt: "desc" },
    });
    expect(entry?.details).toBe("details");
    expect(entry?.targetId).toBe("1");
  });
});