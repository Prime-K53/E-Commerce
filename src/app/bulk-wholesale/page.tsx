import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export const metadata = { title: "Bulk & Wholesale | Prime Printing" };

export default function BulkWholesalePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="rounded-3xl bg-navy-900 px-6 py-12 text-white sm:px-10 sm:py-16">
        <span className="mb-3 block h-1 w-10 rounded-full bg-accent-500" />
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Bulk & Wholesale</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-blue-100/80 sm:text-base">
          Volume printing for schools, companies, bookshops, government institutions, NGOs, resellers and distributors.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { title: "Schools", body: "Class record books, scheme pads, exercise books and school supplies in bulk." },
          { title: "Companies & Offices", body: "Letterheads, forms, reports and branded stationery for the whole organisation." },
          { title: "Bookshops & Retailers", body: "Trade pricing on books, stationery and print for resale." },
          { title: "Government & NGOs", body: "Tender-ready printing, documents and institutional supplies." },
          { title: "Resellers & Distributors", body: "Distributor price lists with quantity breaks and reliable fulfilment." },
          { title: "Wholesale Products", body: "Bulk quantities of standard products at wholesale price lists." },
        ].map((item, index) => (
          <div key={index} className="rounded-2xl border border-line bg-card p-6 shadow-sm dark:border-navy-800 dark:bg-navy-900">
            <h2 className="text-lg font-semibold text-navy-900 dark:text-white">{item.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted dark:text-navy-100/70">{item.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-14 grid gap-6 rounded-2xl border border-line bg-card p-8 shadow-sm sm:grid-cols-2 dark:border-navy-800 dark:bg-navy-900">
        <div>
          <h2 className="text-xl font-semibold text-navy-900 dark:text-white">Open a wholesale account</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted dark:text-navy-100/70">
            Business registration requires verification. Once approved, your account receives its assigned price
            list, quantity breaks and eligible credit facilities.
          </p>
          <Link
            href="/account/register"
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-accent-500 px-5 py-3 text-sm font-semibold text-navy-900 transition hover:bg-accent-600"
          >
            Register your business <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
        <div>
          <h2 className="text-xl font-semibold text-navy-900 dark:text-white">Request bulk pricing</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted dark:text-navy-100/70">
            Not ready to register? Tell us about your volume and we will prepare a quotation.
          </p>
          <Link
            href="/request-quote"
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl border border-navy-900 px-5 py-3 text-sm font-semibold text-navy-900 transition hover:bg-navy-50 dark:border-white dark:text-white dark:hover:bg-navy-800"
          >
            Request a quote <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
