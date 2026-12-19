import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata = { title: "Custom Printing | Prime Printing" };

export default function CustomPrintingPage() {
  const items = [
    { title: "Banners", body: "PVC and fabric banners for events, promotions and shopfronts in any size." },
    { title: "Business Cards", body: "Full-colour business cards with matt or gloss lamination and foil options." },
    { title: "Branded Materials", body: "Letterheads, envelopes, compliment slips and presentation folders with your brand." },
    { title: "Promotional Products", body: "Stickers, mugs, pens, calendars and giveaways printed with your message." },
    { title: "Event Printing", body: "Invitations, programmes, tickets and signage for weddings and events." },
    { title: "Special Orders", body: "Anything bespoke — describe the job and we will quote you." },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <section className="overflow-hidden bg-navy-900 text-white dark:bg-[#0b1930]">
        <div className="grid gap-0 lg:grid-cols-12">
          <div className="p-6 sm:p-10 lg:col-span-7 lg:p-12">
            <span className="mb-3 block h-1 w-10 bg-ochre-400" />
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/60">
              Prime Printing · Dedza, Malawi
            </p>
            <h1 className="mt-3 font-display text-[32px] font-semibold leading-tight tracking-tight sm:text-[40px]">
              Custom Printing
            </h1>
            <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-white/70 sm:text-base">
              Branded and personalised print, made to your specification. Configure online, upload
              artwork or request a quote.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link
                href="/request-quote"
                className="inline-flex items-center gap-2 rounded-sm bg-white px-4 py-2.5 text-[13px] font-semibold text-navy-900 transition-colors hover:bg-white/90"
              >
                Request a quote
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-sm border border-white/20 px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-white/10"
              >
                Browse products
              </Link>
            </div>
          </div>
          <div className="hidden border-l border-white/10 lg:col-span-5">
            <div className="pp-grid-dark h-full" />
          </div>
        </div>
      </section>

      <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div
            key={item.title}
            className="group flex h-full flex-col border border-line bg-white p-6 shadow-sm transition-colors hover:border-line-strong dark:border-navy-800 dark:bg-navy-900"
          >
            <h2 className="font-display text-[19px] font-semibold text-navy-900 dark:text-white">
              {item.title}
            </h2>
            <p className="mt-2 flex-1 text-[13px] leading-relaxed text-ink-muted dark:text-navy-100/70">
              {item.body}
            </p>
            <Link
              href="/request-quote"
              className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-verdigris hover:underline hover:underline-offset-4 dark:text-blue-300"
            >
              Request a quote
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        ))}
      </div>

      <section className="mt-14 border border-line bg-white p-6 shadow-sm sm:p-8 dark:border-navy-800 dark:bg-navy-900">
        <span className="mb-3 block h-1 w-10 bg-ochre-400" />
        <h2 className="font-display text-[22px] font-semibold text-navy-900 dark:text-white">
          How custom printing works
        </h2>
        <ol className="mt-4 grid gap-4 sm:grid-cols-3">
          {[
            "Tell us about the job — size, material, quantity and finish.",
            "Upload artwork or describe your requirement.",
            "We quote, you approve, we print.",
          ].map((step, index) => (
            <li key={step} className="text-[13px] leading-relaxed text-ink-muted dark:text-navy-100/70">
              <span className="mr-2 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-navy-900 text-[11px] font-bold text-white tabular-nums dark:bg-white dark:text-navy-900">
                {index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}