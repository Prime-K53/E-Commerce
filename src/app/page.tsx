import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Sparkles, Truck } from "lucide-react";
import { db } from "@/lib/db";
import { getActiveProducts } from "@/lib/catalog";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { formatMWK } from "@/lib/money";
export default async function Home() {
  const lang = await getLang();
  const products = await getActiveProducts();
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
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <section className="relative overflow-hidden rounded-3xl bg-navy-900 px-5 py-10 text-white sm:px-10 sm:py-16 lg:px-12 lg:py-20">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="pp-grid-dark absolute inset-0" />
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-600/25 blur-3xl" />
          <div className="absolute -bottom-28 -left-16 h-72 w-72 rounded-full bg-accent-500/20 blur-3xl" />
        </div>

        <div className="relative">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-blue-200/90 sm:text-xs">
            Prime Printing · Dedza, Malawi
          </p>
          <h1 className="mt-3 max-w-3xl text-3xl font-semibold leading-[1.08] tracking-tight sm:mt-4 sm:text-4xl lg:text-5xl">
            {t(lang, "home.heroTitle")}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-blue-100/80 sm:mt-4 sm:text-base lg:text-lg">
            {t(lang, "home.heroSubtitle")}
          </p>
          <div className="mt-6 flex flex-wrap gap-3 sm:mt-8">
            <Link
              href="/#products"
              className="inline-flex items-center justify-center rounded-xl bg-accent-500 px-5 py-3 text-sm font-semibold text-navy-900 shadow-sm transition hover:bg-accent-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent-500/40 sm:px-6 sm:py-3.5"
            >
              {t(lang, "home.ctaBrowse")}
            </Link>
            <Link
              href="/track"
              className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/30 sm:px-6 sm:py-3.5"
            >
              {t(lang, "home.ctaTrack")}
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-10 grid gap-4 sm:grid-cols-3">
        {features.map((feature) => (
          <div
            key={feature.titleKey}
            className="h-full rounded-2xl border border-line bg-card p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md dark:border-navy-800 dark:bg-navy-900"
          >
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-100 dark:bg-navy-800 dark:text-blue-300 dark:ring-navy-700">
              <feature.Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="mt-3 font-semibold text-navy-900 dark:text-white">
              {t(lang, feature.titleKey)}
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-muted dark:text-navy-100/70">
              {t(lang, feature.textKey)}
            </p>
          </div>
        ))}
      </section>

      <section id="categories" className="mt-14 scroll-mt-24">
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="mb-3 block h-1 w-10 rounded-full bg-accent-500" />
            <h2 className="text-2xl font-semibold tracking-tight text-navy-900 sm:text-3xl dark:text-white">
              Popular categories
            </h2>
            <p className="mt-1.5 text-sm text-muted dark:text-navy-100/70">
              Printing services, custom work, bulk printing and stationery.
            </p>
          </div>
          <Link href="/categories" className="hidden text-sm font-semibold text-blue-600 sm:inline dark:text-blue-400">
            View all categories
          </Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/categories/${category.slug}`}
              className="group rounded-xl border border-line bg-card p-4 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 dark:border-navy-800 dark:bg-navy-900"
            >
              <h3 className="text-sm font-semibold text-navy-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
                {lang === "ny" && category.nameNy ? category.nameNy : category.nameEn}
              </h3>
              <p className="mt-1 text-xs text-muted">{category._count?.products ?? 0} items</p>
            </Link>
          ))}
        </div>
      </section>

      <section id="products" className="mt-14 scroll-mt-24">
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="mb-3 block h-1 w-10 rounded-full bg-accent-500" />
            <h2 className="text-2xl font-semibold tracking-tight text-navy-900 sm:text-3xl dark:text-white">
              {t(lang, "home.sectionProducts")}
            </h2>
            <p className="mt-1.5 text-sm text-muted dark:text-navy-100/70">
              Choose a product, set your options, then design online or upload your print file.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => {
            const name = lang === "ny" ? product.nameNy : product.nameEn;
            return (
              <Link
                key={product.id}
                href={`/products/${product.slug}`}
                className="group flex h-full items-center gap-3 rounded-2xl border border-line bg-card p-3 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md dark:border-navy-800 dark:bg-navy-900 dark:hover:border-navy-700"
              >
                <div
                  aria-hidden="true"
                  className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-navy-50 dark:bg-navy-900 sm:h-20 sm:w-20"
                >
                  <div className="pp-grid absolute inset-0" />
                  <div className="absolute inset-0 grid place-items-center">
                    <span className="text-xs font-bold tracking-tight text-navy-900 sm:text-sm dark:text-navy-100">
                      {name.slice(0, 2).toUpperCase()}
                    </span>
                  </div>
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <h3 className="truncate text-sm font-semibold leading-tight text-navy-900 dark:text-white">
                    {name}
                  </h3>
                  <p className="mt-0.5 line-clamp-1 text-xs leading-snug text-muted dark:text-navy-100/70">
                    {lang === "ny" ? product.descNy : product.descEn}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-semibold text-navy-900 dark:text-white">
                      {t(lang, "product.from")}{" "}
                      <span className="text-blue-600 dark:text-blue-400">
                        {formatMWK(product.basePrice)}
                      </span>
                    </p>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-navy-900 dark:group-hover:text-white"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mt-14 rounded-3xl border border-line bg-card p-6 shadow-sm sm:p-10 dark:border-navy-800 dark:bg-navy-900">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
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
          ].map((item, index) => (
            <div key={index}>
              <h3 className="text-sm font-semibold text-navy-900 dark:text-white">{item.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted dark:text-navy-100/70">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14 rounded-3xl bg-navy-900 px-6 py-10 text-white sm:px-10 sm:py-12">
        <div className="grid gap-8 sm:grid-cols-2">
          <div>
            <span className="mb-3 block h-1 w-10 rounded-full bg-accent-500" />
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Bulk & wholesale</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-blue-100/80">
              Schools, companies, bookshops, government institutions, NGOs, resellers and distributors receive
              category pricing, quantity breaks and eligible credit facilities after approval.
            </p>
            <Link
              href="/bulk-wholesale"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-accent-500 px-5 py-3 text-sm font-semibold text-navy-900 transition hover:bg-accent-600"
            >
              Wholesale information <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div>
            <span className="mb-3 block h-1 w-10 rounded-full bg-accent-500" />
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Custom printing</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-blue-100/80">
              Banners, business cards, branded materials and special printing orders — configure online, upload
              artwork, or request a quotation for complex work.
            </p>
            <Link
              href="/custom-printing"
              className="mt-5 inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Explore custom printing <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-14 rounded-3xl border border-line bg-card p-6 shadow-sm sm:p-10 dark:border-navy-800 dark:bg-navy-900">
        <div className="grid gap-8 sm:grid-cols-2">
          <div>
            <h2 className="text-xl font-semibold text-navy-900 dark:text-white">Contact & support</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted dark:text-navy-100/70">
              Prime Printing, Dedza Boma, Dedza, Malawi. Message us on WhatsApp during working hours or visit
              our shop to discuss your job in person.
            </p>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-navy-900 dark:text-white">Request a quote</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted dark:text-navy-100/70">
              Complex printing work? Describe the job, upload artwork and receive a quotation before you commit.
            </p>
            <Link
              href="/request-quote"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-accent-500 px-5 py-3 text-sm font-semibold text-navy-900 transition hover:bg-accent-600"
            >
              Request a quote <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="relative mt-14 overflow-hidden rounded-3xl bg-navy-900 px-5 py-8 text-white sm:px-8 sm:py-10">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="pp-grid-dark absolute inset-0" />
          <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent-500/20 blur-3xl" />
        </div>

        <div className="relative">
          <span className="mb-3 block h-1 w-10 rounded-full bg-accent-500" />
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
            {t(lang, "order.trackYourOrder")}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-blue-100/80">
            {t(lang, "order.pendingPayment")}
          </p>
          <Link
            href="/track"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-accent-500 px-5 py-3 text-sm font-semibold text-navy-900 shadow-sm transition hover:bg-accent-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent-500/40"
          >
            {t(lang, "nav.track")}
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}