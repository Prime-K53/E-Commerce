import { db } from "@/lib/db";
import { getCustomerSession } from "@/lib/auth/session";
import { storage } from "@/lib/storage/provider";
import { assertAllowedFile } from "@/lib/upload-policy";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getCustomerSession();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const attachment = await db.fileAttachment.findUnique({ where: { id } });
  if (!attachment) {
    return Response.json({ error: "File not found." }, { status: 404 });
  }
  // Ownership: the file must belong to the signed-in customer account
  const owns = attachment.customerId === session.user.customerId;
  let orderOk = false;
  let quotationOk = false;
  if (!owns && attachment.orderId) {
    const order = await db.order.findUnique({ where: { id: attachment.orderId } });
    orderOk = Boolean(order?.customerId === session.user.customerId);
  }
  if (!owns && !orderOk && attachment.quotationId) {
    const quotation = await db.quotation.findUnique({ where: { id: attachment.quotationId } });
    quotationOk = Boolean(quotation?.customerId === session.user.customerId);
  }
  if (!owns && !orderOk && !quotationOk) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  const buffer = await storage.read(attachment.storageKey);
  if (!buffer) {
    return Response.json({ error: "File unavailable." }, { status: 410 });
  }
  return new Response(new Blob([new Uint8Array(buffer)]), {
    headers: {
      "content-type": attachment.mime || "application/octet-stream",
      "content-disposition": `attachment; filename="${encodeURIComponent(attachment.originalName)}"`,
    },
  });
}
