import { db } from "@/lib/db";
import { getCustomerSession } from "@/lib/auth/session";
import { storage } from "@/lib/storage/provider";
import { assertAllowedFile } from "@/lib/upload-policy";
import { createHash } from "node:crypto";

export async function POST(request: Request) {
  const session = await getCustomerSession();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "No file received." }, { status: 400 });
  }
  try {
    await assertAllowedFile(file, "customer");
  } catch (error) {
    return Response.json({ error: (error as Error).message }, { status: 400 });
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  const { key } = await storage.save(buffer, { originalName: file.name, mime: file.type || "application/octet-stream", folder: "customer" });
  const hash = createHash("sha256").update(buffer).digest("hex");
  const attachment = await db.fileAttachment.create({
    data: {
      storageKey: key,
      originalName: file.name,
      mime: file.type || "application/octet-stream",
      size: buffer.length,
      hash,
      folder: "customer",
      uploadedBy: session.user.id,
      customerId: session.user.customerId,
    },
  });
  return Response.json({ id: attachment.id, name: file.name });
}
