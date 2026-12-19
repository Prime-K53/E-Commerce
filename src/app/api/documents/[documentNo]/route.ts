import { db } from "@/lib/db";
import { getCustomerSession } from "@/lib/auth/session";
import { canAccessBranch } from "@/lib/auth/permissions";
import { storage } from "@/lib/storage/provider";

export async function GET(request: Request, { params }: { params: Promise<{ documentNo: string }> }) {
  const { documentNo } = await params;
  const session = await getCustomerSession();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const document = await db.customerDocument.findUnique({ where: { documentNo } });
  if (!document) {
    return Response.json({ error: "Document not found." }, { status: 404 });
  }
  const ownCustomer = document.customerId === session.user.customerId;
  const branchOk = document.branchId ? canAccessBranch(session.user, document.branchId) : true;
  if (!ownCustomer || !branchOk) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!document.pdfPath) {
    return Response.json({ error: "Document file unavailable." }, { status: 410 });
  }
  const buffer = await storage.read(document.pdfPath);
  if (!buffer) {
    return Response.json({ error: "Document file unavailable." }, { status: 410 });
  }
  return new Response(new Blob([new Uint8Array(buffer)]), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `attachment; filename="${documentNo}.pdf"`,
    },
  });
}
