import { db } from "@/lib/db";
import { storage } from "@/lib/storage/provider";
import { PDFDocument, rgb } from "pdf-lib";

export type DocumentType =
  | "QUOTATION"
  | "PROFORMA_INVOICE"
  | "PAYMENT_RECEIPT"
  | "DELIVERY_NOTE"
  | "ACCOUNT_STATEMENT"
  | "TAX_INVOICE";

async function nextDocumentNo(type: DocumentType): Promise<string> {
  await db.counter.upsert({ where: { name: `docNo:${type}` }, create: { name: `docNo:${type}`, value: 0 }, update: {} });
  const updated = await db.counter.update({ where: { name: `docNo:${type}` }, data: { value: { increment: 1 } } });
  const prefix = type === "QUOTATION" ? "QTN" : type === "PAYMENT_RECEIPT" ? "RCP" : type === "DELIVERY_NOTE" ? "DLV" : type === "ACCOUNT_STATEMENT" ? "STA" : "INV";
  return `${prefix}-${String(updated.value).padStart(5, "0")}`;
}

async function renderPdf(title: string, lines: string[]): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]);
  const { width } = page.getSize();
  page.drawText("Prime Printing", { x: 50, y: 780, size: 18 });
  page.drawText(title, { x: 50, y: 750, size: 12 });
  let y = 720;
  for (const line of lines) {
    if (y < 50) break;
    page.drawText(line, { x: 50, y, size: 9, color: rgb(0.2, 0.2, 0.2) });
    y -= 14;
  }
  const bytes = await doc.save();
  return Buffer.from(bytes);
}

export async function issueDocument(
  opts: {
    type: DocumentType;
    customerId: string;
    branchId?: string | null;
    entityType?: string;
    entityId?: string;
    reference?: string;
    values: Record<string, unknown>;
    lines: string[];
  }
): Promise<{ documentNo: string }> {
  const documentNo = await nextDocumentNo(opts.type);
  const pdf = await renderPdf(opts.type.replace(/_/g, " "), opts.lines);
  const { key } = await storage.save(pdf, { originalName: `${documentNo}.pdf`, mime: "application/pdf", folder: "documents" });
  await db.customerDocument.create({
    data: {
      documentNo,
      customerId: opts.customerId,
      branchId: opts.branchId ?? null,
      type: opts.type,
      reference: opts.reference ?? null,
      entityType: opts.entityType ?? null,
      entityId: opts.entityId ?? null,
      valuesJson: JSON.stringify(opts.values),
      pdfPath: key,
      status: "ISSUED",
      issuedAt: new Date(),
    },
  });
  return { documentNo };
}
