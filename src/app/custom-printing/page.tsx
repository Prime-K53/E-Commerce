import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export const metadata = { title: "Custom Printing | Prime Printing" };

export default function CustomPrintingPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="rounded-3xl bg-navy-900 px-6 py-12 text-white sm:px-10 sm:py-16">
        <span className="mb-3 block h-1 w-10 rounded-full bg-accent-500" />
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Custom Printing</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-blue-100/80 sm:text-base">
          Branded and personalised print, made to your specification. Configure online, upload artwork or request a quote.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { title: "Banners", body: "PVC and fabric banners for events, promotions and shopfronts in any size." },
          { title: "Business Cards", body: "Full-colour business cards with matt or gloss lamination and foil options." },
          { title: "Branded Materials", body: "Letterheads, envelopes, compliment slips and presentation folders with your brand." },
          { title: "Promotional Products", body: "Stickers, mugs, pens, calendars and giveaways printed with your message." },
          { title: "Event Printing", body: "Invitations, programmes, tickets and signage for weddings and events." },
          { title: "Special Orders", body: "Anything bespoke — describe the job and we will quote you." },
        ].map((item, index) => (
          <div key={index} className="rounded-2xl border border-line bg-card p-6 shadow-sm dark:border-navy-800 dark:bg-navy-900">
            <h2 className="text-lg font-semibold text-navy-900 dark:text-white">{item.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted dark:text-navy-100/70">{item.body}</p>
            <Link
              href="/request-quote"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400"
            >
              Request a quote <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        ))}
      </div>

      <div className="mt-14 rounded-2xl border border-line bg-card p-8 shadow-sm dark:border-navy-800 dark:bg-navy-900">
        <h2 className="text-xl font-semibold text-navy-900 dark:text-white">How custom printing works</h2>
        <ol className="mt-4 grid gap-4 sm:grid-cols-3">
          {["Tell us about the job — size, material, quantity and finish.", "Upload artwork or describe your requirement.", "We quote, you approve, we print."].map(
            (step, index) => (
              <li key={index} className="text-sm leading-relaxed text-muted dark:text-navy-100/70">
                <span className="mr-2 rounded-full bg-accent-500 px-2 py-0.5 text-xs font-bold text-navy-900">{index + 1}</span>
                {step}
              </li>
            )
          )}
        </ol>
      </div>
    </div>
  );
}
