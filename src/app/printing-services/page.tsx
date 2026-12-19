import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata = { title: "Printing Services | Prime Printing" };

export default function PrintingServicesPage() {
  const services = [
    { title: "Photocopying", body: "Fast, clean photocopies in black and white or full colour, single or double-sided." },
    { title: "Typing & Typesetting", body: "Professional typing, formatting and typesetting for letters, reports, theses and books." },
    { title: "Graphic Design", body: "Logo design, flyer layout, poster artwork and brand materials prepared by our design team." },
    { title: "Document Printing", body: "Reports, manuals, proposals and booklets printed and bound to a professional standard." },
    { title: "Binding & Finishing", body: "Spiral, comb and perfect binding with laminating, foiling and embossing options." },
    { title: "Large Format", body: "Posters, banners and signage printed up to A0 on quality stocks." },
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
              Printing Services
            </h1>
            <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-white/70 sm:text-base">
              Everyday print services for documents, schoolwork, office work and creative projects.
            </p>
            <Link
              href="/request-quote"
              className="mt-6 inline-flex items-center gap-2 rounded-sm bg-white px-4 py-2.5 text-[13px] font-semibold text-navy-900 transition-colors hover:bg-white/90"
            >
              Request a quote
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="hidden border-l border-white/10 lg:col-span-5">
            <div className="pp-grid-dark h-full" />
          </div>
        </div>
      </section>

      <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <div
            key={service.title}
            className="group flex h-full flex-col border border-line bg-white p-6 shadow-sm transition-colors hover:border-line-strong dark:border-navy-800 dark:bg-navy-900"
          >
            <h2 className="font-display text-[19px] font-semibold text-navy-900 dark:text-white">
              {service.title}
            </h2>
            <p className="mt-2 flex-1 text-[13px] leading-relaxed text-ink-muted dark:text-navy-100/70">
              {service.body}
            </p>
            <Link
              href="/request-quote"
              className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-verdigris hover:underline hover:underline-offset-4 dark:text-blue-300"
            >
              Ask us
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        ))}
      </div>

      <section className="mt-14 grid grid-cols-1 divide-y divide-line border border-line bg-white md:grid-cols-3 md:divide-x md:divide-y-0 dark:divide-navy-800 dark:border-navy-800 dark:bg-navy-900">
        {[
          {
            step: "01",
            title: "Submit files or bring a USB",
            desc: "PDF, DOCX, PNG, and high-res JPEG accepted online or at the Dedza Boma front counter.",
          },
          {
            step: "02",
            title: "Quick preflight & proof",
            desc: "We verify margins, font embedding, and colour mode before committing your job to press.",
          },
          {
            step: "03",
            title: "Collect or free town delivery",
            desc: "Receive SMS/account notification when ready. Free delivery anywhere within Dedza town.",
          },
        ].map((item) => (
          <div key={item.step} className="p-5 sm:p-6">
            <span className="font-mono text-[11px] tabular-nums text-ochre-600 dark:text-ochre-300">
              {item.step}
            </span>
            <h2 className="mt-1 font-display text-[18px] font-semibold text-navy-900 dark:text-white">
              {item.title}
            </h2>
            <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted dark:text-navy-100/70">
              {item.desc}
            </p>
          </div>
        ))}
      </section>
    </div>
  );
}