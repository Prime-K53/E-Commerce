import { redirect } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { getCustomerSession } from "@/lib/auth/session";

export const metadata = { title: "Documents | Prime Printing" };

export default async function AccountDocumentsPage() {
  const session = await getCustomerSession();
  if (!session?.user) redirect("/account/login");
  const documents = await db.customerDocument.findMany({
    where: { customerId: session.user.customerId },
    orderBy: { issuedAt: "desc" },
    take: 30,
  });
  return (
    <div className="pp-screen mx-auto w-full max-w-6xl px-4 pb-6 pt-5 sm:px-6 lg:py-10">
      <h1 className="text-2xl font-semibold tracking-tight text-navy-900 dark:text-white">Document centre</h1>
      <p className="mt-2 text-sm text-muted dark:text-navy-100/70">Quotations, proforma invoices, receipts, delivery notes, statements and tax invoices.</p>
      <div className="mt-6 rounded-2xl border border-line bg-card p-6 shadow-sm dark:border-navy-800 dark:bg-navy-900">
        {documents.length === 0 ? (
          <p className="text-sm text-muted dark:text-navy-100/70">No documents yet.</p>
        ) : (
          <ul className="space-y-3 text-sm">
            {documents.map((document) => (
              <li key={document.id} className="flex items-center justify-between gap-3 border-b border-line pb-2 last:border-0 dark:border-navy-800">
                <Link href={`/api/documents/${document.documentNo}`} className="font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400">
                  {document.documentNo} — {document.type.replace(/_/g, " ")}
                </Link>
                <span className="text-muted dark:text-navy-100/70">{document.issuedAt.toISOString().slice(0, 10)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
