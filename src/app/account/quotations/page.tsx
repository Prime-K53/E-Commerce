import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCustomerSession } from "@/lib/auth/session";

export const metadata = { title: "Quotations | Prime Printing" };

export default async function AccountQuotationsPage() {
  const session = await getCustomerSession();
  if (!session?.user) redirect("/account/login");
  const quotations = await db.quotation.findMany({
    where: { customerId: session.user.customerId },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  return (
    <div className="pp-screen mx-auto w-full max-w-6xl px-4 pb-6 pt-5 sm:px-6 lg:py-10">
      <h1 className="text-2xl font-semibold tracking-tight text-navy-900 dark:text-white">Quotations</h1>
      <div className="mt-6 rounded-2xl border border-line bg-card p-6 shadow-sm dark:border-navy-800 dark:bg-navy-900">
        {quotations.length === 0 ? (
          <p className="text-sm text-muted dark:text-navy-100/70">You have no quotations yet.</p>
        ) : (
          <ul className="space-y-3 text-sm">
            {quotations.map((quotation) => (
              <li key={quotation.id} className="flex items-center justify-between gap-3 border-b border-line pb-2 last:border-0 dark:border-navy-800">
                <span className="font-medium text-navy-900 dark:text-white">{quotation.quotationNo}</span>
                <span className="text-muted dark:text-navy-100/70">{quotation.status.replace(/_/g, " ")}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
