import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export const metadata = { title: "Bulk & Wholesale | Prime Printing" };

export default function BulkWholesalePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="overflow-hidden bg-navy-900 px-6 py-12 text-white sm:px-10 sm:py-16 dark:bg-[#0b1930]">
        <span className="mb-3 block h-1 w-10 bg-ochre-400" />
        <h1 className="font-display text-[32px] font-semibold leading-tight tracking-tight sm:text-[40px]">
          Bulk & Wholesale
        </h1>
        <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-white/70 sm:text-base">
          Volume printing for schools, companies, bookshops, government institutions, NGOs, resellers
          and distributors.
        </p>
      </div>

      <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { title: "Schools", body: "Class record books, scheme pads, exercise books and school supplies in bulk." },
          { title: "Companies & Offices", body: "Letterheads, forms, reports and branded stationery for the whole organisation." },
          { title: "Bookshops & Retailers", body: "Trade pricing on books, stationery and print for resale." },
          { title: "Government & NGOs", body: "Tender-ready printing, documents and institutional supplies." },
          { title: "Resellers & Distributors", body: "Distributor price lists with quantity breaks and reliable fulfilment." },
          { title: "Wholesale Products", body: "Bulk quantities of standard products at wholesale price lists." },
        ].map((item, index) => (
          <div key={index} className="h-full border border-line bg-white p-6 shadow-sm transition-colors hover:border-line-strong dark:border-navy-800 dark:bg-navy-900">
            <h2 className="font-display text-[19px] font-semibold text-navy-900 dark:text-white">{item.title}</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-ink-muted dark:text-navy-100/70">{item.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-14 grid gap-6 rounded-xl border border-line bg-white p-8 shadow-sm sm:grid-cols-2 dark:border-navy-800 dark:bg-navy-900">
        <div>
          <h2 className="font-display text-[22px] font-semibold text-navy-900 dark:text-white">Open a wholesale account</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-ink-muted dark:text-navy-100/70">
            Business registration requires verification. Once approved, your account receives its assigned price
            list, quantity breaks and eligible credit facilities.
          </p>
          <Link
            href="/account/register"
            className="mt-5 inline-flex items-center gap-1.5 rounded-sm bg-navy-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-800 dark:bg-white dark:text-navy-900 dark:hover:bg-navy-100"
          >
            Register your business <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
        <div>
          <h2 className="font-display text-[22px] font-semibold text-navy-900 dark:text-white">Request bulk pricing</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-ink-muted dark:text-navy-100/70">
            Not ready to register? Tell us about your volume and we will prepare a quotation.
          </p>
          <Link
            href="/request-quote"
            className="mt-5 inline-flex items-center gap-1.5 rounded-sm border border-navy-900 px-5 py-3 text-sm font-semibold text-navy-900 transition-colors hover:bg-surface-muted dark:border-white dark:text-white dark:hover:bg-navy-800"
          >
            Request a quote <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
