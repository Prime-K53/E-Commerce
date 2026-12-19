import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export const metadata = { title: "Printing Services | Prime Printing" };

export default function PrintingServicesPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="rounded-3xl bg-navy-900 px-6 py-12 text-white sm:px-10 sm:py-16">
        <span className="mb-3 block h-1 w-10 rounded-full bg-accent-500" />
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Printing Services</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-blue-100/80 sm:text-base">
          Everyday print services for documents, schoolwork, office work and creative projects.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { title: "Photocopying", body: "Fast, clean photocopies in black and white or full colour, single or double-sided.", cta: "Ask us" },
          { title: "Typing & Typesetting", body: "Professional typing, formatting and typesetting for letters, reports, theses and books.", cta: "Ask us" },
          { title: "Graphic Design", body: "Logo design, flyer layout, poster artwork and brand materials prepared by our design team.", cta: "Ask us" },
          { title: "Document Printing", body: "Reports, manuals, proposals and booklets printed and bound to a professional standard.", cta: "Ask us" },
          { title: "Binding & Finishing", body: "Spiral, comb and perfect binding with laminating, foiling and embossing options.", cta: "Ask us" },
          { title: "Large Format", body: "Posters, banners and signage printed up to A0 on quality stocks.", cta: "Ask us" },
        ].map((service, index) => (
          <div key={index} className="rounded-2xl border border-line bg-card p-6 shadow-sm dark:border-navy-800 dark:bg-navy-900">
            <h2 className="text-lg font-semibold text-navy-900 dark:text-white">{service.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted dark:text-navy-100/70">{service.body}</p>
            <Link
              href="/request-quote"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400"
            >
              {service.cta} <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
