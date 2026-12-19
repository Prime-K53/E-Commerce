import { db } from "@/lib/db";
import { getCustomerSession } from "@/lib/auth/session";
import { storage } from "@/lib/storage/provider";
import { isSafeArtworkPath } from "@/lib/order-files";
import { normalizeMwPhone } from "@/lib/whatsapp";
import path from "node:path";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const raw = url.searchParams.get("path") ?? "";
  if (!isSafeArtworkPath(raw)) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  const filename = path.basename(raw);
  const folder = raw.startsWith("/uploads/artwork/") ? "artwork" : "products";
  const key = `${folder}/${filename}`;
  const buffer = await storage.read(key);
  if (!buffer) {
    return Response.json({ error: "File unavailable." }, { status: 410 });
  }

  // Ownership: signed-in customer account, or the order's phone match (guest track page)
  const session = await getCustomerSession();
  let authorized = false;
  if (session?.user) {
    const attachment = await db.fileAttachment.findFirst({ where: { storageKey: key } });
    if (attachment) {
      authorized = attachment.customerId === session.user.customerId;
      if (!authorized && attachment.orderId) {
        const order = await db.order.findUnique({ where: { id: attachment.orderId } });
        authorized = Boolean(order?.customerId === session.user.customerId);
      }
      if (!authorized && attachment.quotationId) {
        const quotation = await db.quotation.findUnique({ where: { id: attachment.quotationId } });
        authorized = Boolean(quotation?.customerId === session.user.customerId);
      }
    } else {
      // legacy artwork reference: match against the customer's own orders
      const own = await db.orderItem.findFirst({
        where: { artworkPath: raw },
        include: { order: true },
      });
      authorized = Boolean(own?.order?.customerId === session.user.customerId);
    }
  }
  if (!authorized) {
    const orderNo = url.searchParams.get("orderNo") ?? "";
    const phone = url.searchParams.get("phone") ?? "";
    if (orderNo && phone) {
      const item = await db.orderItem.findFirst({
        where: { artworkPath: raw },
        include: { order: true },
      });
      const normalized = normalizeMwPhone(phone);
      authorized =
        Boolean(item?.order?.orderNo === orderNo.trim().toUpperCase()) &&
        Boolean(normalized && normalizeMwPhone(item?.order?.phone ?? "") === normalized);
    }
  }
  if (!authorized) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  return new Response(new Blob([new Uint8Array(buffer)]), {
    headers: {
      "content-type": mimeFor(filename),
      "content-disposition": `attachment; filename="${encodeURIComponent(filename)}"`,
    },
  });
}

function mimeFor(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  switch (ext) {
    case ".pdf": return "application/pdf";
    case ".png": return "image/png";
    case ".jpg":
    case ".jpeg": return "image/jpeg";
    case ".webp": return "image/webp";
    case ".ai": return "application/postscript";
    case ".psd": return "image/vnd.adobe.photoshop";
    default: return "application/octet-stream";
  }
}
