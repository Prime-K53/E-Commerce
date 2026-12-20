import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, Sparkles, Truck } from "lucide-react";
import { db } from "@/lib/db";
import { getActiveProducts } from "@/lib/catalog";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { formatMWK } from "@/lib/money";
import { MobileHome } from "@/components/home-mobile";
import { getSettings } from "@/lib/settings";

export default async function Home() {
  const lang = await getLang();
  const [products, settings] = await Promise.all([getActiveProducts(), getSettings()]);
  const categories = await db.category.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: true } } },
  });

  const features = [
    {
      titleKey: "home.featureQuality",
      textKey: "home.featureQualityText",
      Icon: BadgeCheck,
    },
    {
      titleKey: "home.featureDelivery",
      textKey: "home.featureDeliveryText",
      Icon: Truck,
    },
    {
      titleKey: "home.featureDesign",
      textKey: "home.featureDesignText",
      Icon: Sparkles,
    },
  ];

  return (
    <>
      <MobileHome
        lang={lang}
        settings={settings}
        products={products.map((product) => ({
          id: product.id,
          slug: product.slug,
          nameEn: product.nameEn,
          nameNy: product.nameNy,
          descEn: product.descEn,
          descNy: product.descNy,
          image: product.image,
          basePrice: product.basePrice,
          sku: product.sku,
          sortOrder: product.sortOrder,
        }))}
        categories={categories.map((category) => ({
          id: category.id,
          slug: category.slug,
          nameEn: category.nameEn,
          nameNy: category.nameNy,
          count: category._count?.products ?? 0,
        }))}
      />
    <div className="mx-auto hidden w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:block">
      <section className="grid grid-cols-1 overflow-hidden border border-line bg-white lg:grid-cols-12">
        <div className="flex flex-col justify-between p-5 sm:p-7 lg:col-span-5 lg:p-8">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-ink-subtle">
              Dedza Boma, Malawi · Print &amp; Fine Stationery
            </p>
            <h1 className="mt-3 font-display text-[clamp(1.9rem,3.2vw,2.9rem)] font-semibold leading-[1.08] tracking-tight text-navy-900 dark:text-white">
              {t(lang, "home.heroTitle")}
            </h1>
            <p className="mt-3 max-w-[44ch] text-[13.5px] leading-relaxed text-ink-muted dark:text-navy-100/70">
              {t(lang, "home.heroSubtitle")}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Link
                href="/#products"
                className="inline-flex h-10 items-center gap-2 rounded-sm bg-navy-900 px-4 text-[13px] font-medium text-white transition-colors hover:bg-navy-800 dark:bg-white dark:text-navy-900"
              >
                {t(lang, "home.ctaBrowse")}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/track"
                className="inline-flex h-10 items-center rounded-sm border border-line-strong bg-white px-4 text-[13px] font-medium text-ink transition-colors hover:bg-surface-muted dark:border-navy-700 dark:bg-navy-900 dark:text-navy-100"
              >
                {t(lang, "home.ctaTrack")}
              </Link>
            </div>
          </div>

          <div className="mt-6 border-t border-line pt-3.5">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] tabular-nums text-ink-subtle">Featured · 01 / 03</p>
                <p className="mt-1 text-[13px] font-medium text-ink">Stationery Suites</p>
                <p className="text-[11.5px] text-ink-muted">
                  Letterheads, cotton cards &amp; envelopes printed in Dedza
                </p>
              </div>
              <Link
                href="/products/business-cards"
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-sm bg-white px-3 text-[12px] font-semibold text-navy-900 ring-1 ring-line transition-colors hover:bg-surface-muted"
              >
                Configure
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[
                { index: "01", label: "Stationery" },
                { index: "02", label: "Business Cards" },
                { index: "03", label: "Wedding & Events" },
              ].map((slide, idx) => (
                <div key={slide.index} className="min-w-0">
                  <div className="flex items-center justify-between font-mono text-[10.5px] tabular-nums">
                    <span className={idx === 0 ? "font-semibold text-navy-900" : "text-ink-subtle"}>
                      {slide.index}
                    </span>
                    {idx === 0 && <span className="h-[2px] w-4 bg-navy-900" />}
                  </div>
                  <p
                    className={`mt-0.5 truncate text-[11px] font-medium ${
                      idx === 0 ? "text-ink" : "text-ink-subtle"
                    }`}
                  >
                    {slide.label}
                  </p>
                  <div className="mt-1 h-[2px] w-full overflow-hidden bg-line">
                    {idx === 0 && <div className="pp-hero-progress h-full bg-navy-900" />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="relative flex flex-col justify-between overflow-hidden border-t border-line bg-surface-muted lg:col-span-7 lg:border-l lg:border-t-0 dark:border-navy-800 dark:bg-navy-900">
          <div aria-hidden="true" className="pp-grid absolute inset-0" />
          <div className="relative flex flex-1 items-center justify-center p-5 sm:p-8">
            <div className="w-full max-w-sm border border-line-strong bg-white p-4 shadow-sm dark:border-navy-700 dark:bg-navy-950">
              <div className="flex items-center justify-between font-mono text-[10.5px] text-ink-subtle">
                <span>Press proof</span>
                <span>300 DPI · 3 mm bleed</span>
              </div>
              <div className="mt-3 aspect-[4/3] bg-gradient-to-br from-[#ECEEEB] via-[#F1F2F0] to-[#DCE2E7] p-4">
                <p className="font-display text-2xl font-semibold leading-tight text-navy-900 dark:text-white">
                  Quality printing, made in Dedza
                </p>
                <p className="mt-2 text-xs text-ink-muted dark:text-navy-100/70">
                  Business cards · 900 × 500 mm · 400 gsm
                </p>
                <div className="mt-4 h-1 w-16 bg-verdigris" />
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-[11px] text-ink-muted dark:border-navy-800">
                <span>
                  Letterheads · cotton cards · envelopes
                </span>
                <Link
                  href="/products/business-cards"
                  className="inline-flex items-center gap-1 font-semibold text-navy-900 hover:underline hover:underline-offset-4 dark:text-white"
                >
                  Configure
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
          <div className="relative flex items-center justify-between gap-4 bg-navy-900 px-5 py-3 text-white dark:bg-navy-950">
            <p className="font-mono text-[11px] tabular-nums text-white/70">
              Featured · 01 / 03
            </p>
            <Link
              href="/custom-printing"
              className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-white hover:underline hover:underline-offset-4"
            >
              Start a custom job
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-8 grid grid-cols-2 divide-y divide-line border-x border-b border-line bg-white md:grid-cols-4 md:divide-x md:divide-y-0 dark:divide-navy-800 dark:border-navy-800">
        {[
          { label: "Press Turnaround", value: "Same day – 48h", note: "Digital & offset runs" },
          { label: "Local Delivery", value: "Free in Dedza", note: "Nationwide courier dispatch" },
          { label: "Payments Accepted", value: "Mobile & Bank", note: "Airtel · Mpamba · NBM · Net-30" },
          { label: "Support", value: "WhatsApp", note: "We reply during working hours" },
        ].map((item) => (
          <div key={item.label} className="px-4 py-3 sm:px-5">
            <p className="text-[11px] font-medium text-ink-subtle">{item.label}</p>
            <p className="mt-0.5 text-[14px] font-semibold text-ink tabular-nums dark:text-white">
              {item.value}
            </p>
            <p className="text-[11.5px] text-ink-muted dark:text-navy-100/70">{item.note}</p>
          </div>
        ))}
      </section>

      <section className="mt-10 grid gap-4 sm:grid-cols-3">
        {features.map((feature) => (
          <div
            key={feature.titleKey}
            className="h-full border border-line bg-card p-4 shadow-sm transition-colors hover:border-line-strong dark:border-navy-800 dark:bg-navy-900"
          >
            <span className="grid h-9 w-9 place-items-center rounded-sm bg-verdigris-soft text-verdigris ring-1 ring-inset ring-verdigris/10 dark:bg-navy-800 dark:text-blue-300 dark:ring-navy-700">
              <feature.Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="mt-3 font-display text-[17px] font-semibold text-navy-900 dark:text-white">
              {t(lang, feature.titleKey)}
            </h3>
            <p className="mt-1 text-[13px] leading-relaxed text-ink-muted dark:text-navy-100/70">
              {t(lang, feature.textKey)}
            </p>
          </div>
        ))}
      </section>

      <section id="categories" className="mt-14 scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3">
          <div>
            <h2 className="font-display text-[22px] font-semibold text-ink sm:text-[24px] dark:text-white">
              Popular categories
            </h2>
            <p className="mt-1 text-[12.5px] text-ink-muted dark:text-navy-100/70">
              Printing services, custom work, bulk printing and stationery.
            </p>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-navy-900 hover:underline hover:underline-offset-4 dark:text-white"
          >
            View all categories
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/categories/${category.slug}`}
              className="group flex h-full flex-col border border-line bg-card p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-sm dark:border-navy-800 dark:bg-navy-900"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10.5px] tabular-nums text-ink-subtle">
                  {String(category._count?.products ?? 0).padStart(2, "0")}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-navy-900 dark:group-hover:text-white" />
              </div>
              <h3 className="mt-3 font-display text-[15px] font-semibold leading-tight text-navy-900 group-hover:text-verdigris dark:text-white dark:group-hover:text-blue-300">
                {lang === "ny" && category.nameNy ? category.nameNy : category.nameEn}
              </h3>
              <p className="mt-1 text-[11.5px] text-ink-muted dark:text-navy-100/70">
                {category._count?.products ?? 0} items
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section id="products" className="mt-14 scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3">
          <div>
            <h2 className="font-display text-[22px] font-semibold text-ink sm:text-[24px] dark:text-white">
              {t(lang, "home.sectionProducts")}
            </h2>
            <p className="mt-1 text-[12.5px] text-ink-muted dark:text-navy-100/70">
              Choose a product, set your options, then design online or upload your print file.
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-navy-900 hover:underline hover:underline-offset-4 dark:text-white"
          >
            View all products
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => {
            const name = lang === "ny" ? product.nameNy : product.nameEn;
            return (
              <div key={product.id} className="pp-stagger-in h-full">
                <Link
                  href={`/products/${product.slug}`}
                  className="group flex h-full items-center gap-3 border border-line bg-card p-3 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-sm dark:border-navy-800 dark:bg-navy-900"
                >
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-sm bg-surface-muted dark:bg-navy-800 sm:h-20 sm:w-20">
                    <div className="pp-grid absolute inset-0" />
                    <div className="absolute inset-0 grid place-items-center">
                      <span className="font-display text-sm font-semibold tracking-tight text-navy-900 sm:text-base dark:text-navy-100">
                        {name.slice(0, 2).toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <h3 className="truncate font-display text-[15px] font-semibold leading-tight text-navy-900 dark:text-white">
                      {name}
                    </h3>
                    <p className="mt-0.5 line-clamp-1 text-[11.5px] leading-snug text-ink-muted dark:text-navy-100/70">
                      {lang === "ny" ? product.descNy : product.descEn}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <p className="truncate text-[11.5px] font-semibold text-ink dark:text-navy-100">
                        {t(lang, "product.from")}{" "}
                        <span className="text-verdigris dark:text-blue-300">
                          {formatMWK(product.basePrice)}
                        </span>
                      </p>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ink-subtle transition group-hover:translate-x-0.5 group-hover:text-navy-900 dark:group-hover:text-white" />
                    </div>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-14 grid grid-cols-2 divide-x divide-line border-y border-line bg-white md:grid-cols-4 dark:divide-navy-800 dark:border-navy-800">
        {[
          {
            title: "Trusted locally",
            body: "Serving Dedza and Malawi with quality printing since our first job.",
          },
          {
            title: "Secure checkout",
            body: "Your files and payment details are handled safely.",
          },
          {
            title: "Support on WhatsApp",
            body: "Message us before and after you order — we reply during working hours.",
          },
          {
            title: "Schools & businesses",
            body: "Approved accounts get business pricing, bulk discounts and credit facilities.",
          },
        ].map((item) => (
          <div key={item.title} className="px-4 py-4 sm:px-5">
            <h3 className="font-display text-[15px] font-semibold text-navy-900 dark:text-white">
              {item.title}
            </h3>
            <p className="mt-1 text-[12px] leading-relaxed text-ink-muted dark:text-navy-100/70">
              {item.body}
            </p>
          </div>
        ))}
      </section>

      <section className="mt-14 overflow-hidden rounded-sm bg-navy-900 text-white dark:bg-[#0b1930]">
        <div className="grid gap-0 lg:grid-cols-2">
          <div className="border-b border-white/10 p-6 sm:p-10 lg:border-b-0 lg:border-r">
            <span className="mb-3 block h-1 w-10 bg-ochre-400" />
            <h2 className="font-display text-[22px] font-semibold tracking-tight sm:text-[24px]">
              Bulk & wholesale
            </h2>
            <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-white/70">
              Schools, companies, bookshops, government institutions, NGOs, resellers and distributors
              receive category pricing, quantity breaks and eligible credit facilities after approval.
            </p>
            <Link
              href="/bulk-wholesale"
              className="mt-5 inline-flex items-center gap-2 rounded-sm bg-white px-4 py-2.5 text-[13px] font-semibold text-navy-900 transition-colors hover:bg-white/90"
            >
              Wholesale information
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="p-6 sm:p-10">
            <span className="mb-3 block h-1 w-10 bg-ochre-400" />
            <h2 className="font-display text-[22px] font-semibold tracking-tight sm:text-[24px]">
              Custom printing
            </h2>
            <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-white/70">
              Banners, business cards, branded materials and special printing orders — configure online,
              upload artwork, or request a quotation for complex work.
            </p>
            <Link
              href="/custom-printing"
              className="mt-5 inline-flex items-center gap-2 rounded-sm border border-white/20 px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-white/10"
            >
              Explore custom printing
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-14 border border-line bg-card p-6 shadow-sm sm:p-10 dark:border-navy-800 dark:bg-navy-900">
        <div className="grid gap-8 sm:grid-cols-2">
          <div>
            <h2 className="font-display text-[20px] font-semibold text-navy-900 dark:text-white">
              Contact & support
            </h2>
            <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-ink-muted dark:text-navy-100/70">
              Prime Printing, Dedza Boma, Dedza, Malawi. Message us on WhatsApp during working hours or
              visit our shop to discuss your job in person.
            </p>
          </div>
          <div>
            <h2 className="font-display text-[20px] font-semibold text-navy-900 dark:text-white">
              Request a quote
            </h2>
            <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-ink-muted dark:text-navy-100/70">
              Complex printing work? Describe the job, upload artwork and receive a quotation before you
              commit.
            </p>
            <Link
              href="/request-quote"
              className="mt-5 inline-flex items-center gap-2 rounded-sm bg-navy-900 px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-navy-800 dark:bg-white dark:text-navy-900"
            >
              Request a quote
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="relative mt-14 overflow-hidden bg-navy-900 px-5 py-8 text-white sm:px-8 sm:py-10 dark:bg-[#0b1930]">
        <div aria-hidden="true" className="pp-grid-dark absolute inset-0" />
        <div className="relative">
          <span className="mb-3 block h-1 w-10 bg-ochre-400" />
          <h2 className="font-display text-[22px] font-semibold tracking-tight sm:text-[24px]">
            {t(lang, "order.trackYourOrder")}
          </h2>
          <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-white/70">
            {t(lang, "order.pendingPayment")}
          </p>
          <Link
            href="/track"
            className="mt-5 inline-flex items-center gap-2 rounded-sm bg-white px-4 py-2.5 text-[13px] font-semibold text-navy-900 transition-colors hover:bg-white/90"
          >
            {t(lang, "nav.track")}
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
    </>
  );
}