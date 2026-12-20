import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  FileUp,
  MessageCircle,
  Palette,
  Phone,
  Search,
  Sparkles,
  Truck,
} from "lucide-react";
import { ProductCard, type CardProduct } from "./product-card";
import { LangToggle } from "./lang-toggle";
import { formatMWK } from "@/lib/money";
import { waLink } from "@/lib/whatsapp";
import type { Lang } from "@/lib/i18n";

type MobileCategory = {
  id: string;
  slug: string;
  nameEn: string;
  nameNy: string | null;
  count: number;
};

const SERVICES = [
  {
    title: "Photocopying & document printing",
    body: "Black and white or full colour, single or double sided.",
    Icon: FileUp,
  },
  {
    title: "Graphic design",
    body: "Logos, flyers, posters and brand materials by our design team.",
    Icon: Palette,
  },
  {
    title: "Binding, laminating & finishing",
    body: "Spiral, comb and perfect binding plus lamination.",
    Icon: BadgeCheck,
  },
  {
    title: "Large format",
    body: "Posters, banners and signage printed up to A0.",
    Icon: Sparkles,
  },
];

export function MobileHome({
  products,
  categories,
  lang,
  settings,
}: {
  products: (CardProduct & { sortOrder: number })[];
  categories: MobileCategory[];
  lang: Lang;
  settings: Record<string, string>;
}) {
  const popular = products.slice(0, 6);
  const phone = settings["shop.phone"] ?? "";
  const whatsapp = settings["shop.whatsapp"] ?? "";
  const address = settings["shop.address"] ?? "Dedza Boma, Dedza, Malawi";
  const hours = "Mon – Sat, 07:30 – 17:30";
  const helpMessage = encodeURIComponent("Hello Prime Printing, I need help with a print order.");

  return (
    <div className="pp-screen lg:hidden">
      <div className="pp-safe-x pt-3">
        {/* Search bar */}
        <Link
          href="/shop?focus=search"
          className="pp-press flex min-h-12 items-center gap-2.5 rounded-xl border border-line bg-white px-3.5 text-[13.5px] text-ink-subtle shadow-sm"
        >
          <Search className="h-[18px] w-[18px] shrink-0 text-navy-900" aria-hidden="true" />
          <span className="truncate">
            {lang === "ny" ? "Sakani katundu wa kuprinta…" : "Search business cards, flyers, posters…"}
          </span>
        </Link>

        {/* Compact welcome / promotional block */}
        <section className="relative mt-3 overflow-hidden rounded-xl bg-navy-900 px-4 py-4 text-white">
          <div aria-hidden="true" className="pp-grid-dark absolute inset-0" />
          <div className="relative">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/70">
              Quality • Reliable • Affordable
            </p>
            <h1 className="mt-1.5 font-display text-[22px] font-semibold leading-[1.12] tracking-tight">
              {lang === "ny" ? "Kuprinta kwabwino, ku Dedza" : "Printing, made simple in Dedza"}
            </h1>
            <p className="mt-1.5 max-w-[34ch] text-[12.5px] leading-relaxed text-white/75">
              {lang === "ny"
                ? "Pangani pa intaneti kapena tumizani fayilo yanu. Tikukonzerani mwamsanga."
                : "Pick a product, choose your options, then design online or upload your file."}
            </p>
            <div className="mt-3.5 flex items-center gap-2">
              <Link
                href="/shop"
                className="pp-press inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-white px-3.5 text-[12.5px] font-semibold text-navy-900"
              >
                {lang === "ny" ? "Gulani" : "Shop products"}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/track"
                className="pp-press inline-flex min-h-10 items-center rounded-lg border border-white/25 px-3.5 text-[12.5px] font-semibold text-white"
              >
                {lang === "ny" ? "Onani oda" : "Track order"}
              </Link>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="mt-5" aria-labelledby="home-categories">
          <div className="flex items-center justify-between gap-3">
            <h2
              id="home-categories"
              className="font-display text-[18px] font-semibold tracking-tight text-navy-900"
            >
              {lang === "ny" ? "Mitundu" : "Categories"}
            </h2>
            <Link
              href="/categories"
              className="inline-flex min-h-10 items-center gap-1 text-[12px] font-semibold text-verdigris"
            >
              {lang === "ny" ? "Zonse" : "View all"}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="pp-hide-scrollbar -mx-4 mt-2 flex snap-x gap-2 overflow-x-auto px-4 pb-1">
            {categories.map((category) => {
              const name = lang === "ny" && category.nameNy ? category.nameNy : category.nameEn;
              return (
                <Link
                  key={category.id}
                  href={`/categories/${category.slug}`}
                  className="pp-press flex w-[116px] shrink-0 snap-start flex-col justify-between rounded-xl border border-line bg-white p-3 shadow-sm"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-verdigris-soft font-display text-[12px] font-bold text-verdigris">
                    {name.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="mt-3 line-clamp-2 text-[12.5px] font-semibold leading-tight text-navy-900">
                    {name}
                  </span>
                  <span className="mt-0.5 text-[10.5px] text-ink-subtle">
                    {category.count} {lang === "ny" ? "zinthu" : category.count === 1 ? "item" : "items"}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Popular products */}
        <section className="mt-5" aria-labelledby="home-products">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2
                id="home-products"
                className="font-display text-[18px] font-semibold tracking-tight text-navy-900"
              >
                {lang === "ny" ? "Katundu wotchuka" : "Popular products"}
              </h2>
              <p className="text-[11.5px] text-ink-muted">
                {lang === "ny" ? "Mitengo kuyambira pa" : "Starting prices in MWK"}
              </p>
            </div>
            <Link
              href="/shop"
              className="inline-flex min-h-10 items-center gap-1 text-[12px] font-semibold text-verdigris"
            >
              {lang === "ny" ? "Zonse" : "View all"}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-2.5 grid grid-cols-1 gap-3 min-[340px]:grid-cols-2">
            {popular.map((product, index) => (
              <ProductCard key={product.id} product={product} lang={lang} priority={index < 2} />
            ))}
          </div>
          {products.length > popular.length && (
            <Link href="/shop" className="pp-btn-secondary mt-3 w-full">
              {lang === "ny" ? "Onani katundu wonse" : "Browse all products"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </section>

        {/* Featured printing services */}
        <section className="mt-6" aria-labelledby="home-services">
          <div className="flex items-center justify-between gap-3">
            <h2
              id="home-services"
              className="font-display text-[18px] font-semibold tracking-tight text-navy-900"
            >
              {lang === "ny" ? "Ntchito zaprinta" : "Printing services"}
            </h2>
            <Link
              href="/printing-services"
              className="inline-flex min-h-10 items-center gap-1 text-[12px] font-semibold text-verdigris"
            >
              {lang === "ny" ? "Onani" : "Details"}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <ul className="mt-2 divide-y divide-line overflow-hidden rounded-xl border border-line bg-white shadow-sm">
            {SERVICES.map((service) => (
              <li key={service.title}>
                <Link
                  href="/printing-services"
                  className="pp-press flex min-h-14 items-center gap-3 px-3.5 py-3"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-verdigris-soft text-verdigris">
                    <service.Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13.5px] font-semibold text-navy-900">
                      {service.title}
                    </span>
                    <span className="mt-0.5 block text-[11.5px] leading-snug text-ink-muted">
                      {service.body}
                    </span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-subtle" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Special offers / bulk */}
        <section className="mt-6" aria-labelledby="home-offers">
          <h2
            id="home-offers"
            className="font-display text-[18px] font-semibold tracking-tight text-navy-900"
          >
            {lang === "ny" ? "Zapadera" : "Offers & bulk printing"}
          </h2>
          <div className="mt-2.5 rounded-xl border border-ochre-300/70 bg-ochre-soft p-4">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white text-ochre-600">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[14px] font-semibold text-navy-900">
                  Bulk &amp; wholesale pricing
                </p>
                <p className="mt-1 text-[12px] leading-relaxed text-ink-muted">
                  Schools, companies, NGOs and resellers get category pricing, quantity breaks and
                  credit after approval.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link href="/bulk-wholesale" className="pp-btn-primary !min-h-10 !px-3.5 !text-[12.5px]">
                    Wholesale info
                  </Link>
                  <Link href="/request-quote" className="pp-btn-secondary !min-h-10 !px-3.5 !text-[12.5px]">
                    Request a quote
                  </Link>
                </div>
              </div>
            </div>
          </div>
          {products.length > 0 && (
            <p className="mt-2 text-[11.5px] leading-relaxed text-ink-muted">
              Prices shown are starting prices from{" "}
              <span className="font-mono tabular-nums">
                {formatMWK(Math.min(...products.map((product) => product.basePrice)))}
              </span>
              . Your final price updates as you choose options.
            </p>
          )}
        </section>

        {/* Delivery information */}
        <section className="mt-6" aria-labelledby="home-delivery">
          <h2
            id="home-delivery"
            className="font-display text-[18px] font-semibold tracking-tight text-navy-900"
          >
            {lang === "ny" ? "Kuperekera" : "Delivery & collection"}
          </h2>
          <div className="mt-2.5 rounded-xl border border-line bg-white p-4 shadow-sm">
            <ul className="space-y-3 text-[12.5px]">
              <li className="flex items-start gap-3">
                <Truck className="mt-0.5 h-[18px] w-[18px] shrink-0 text-verdigris" aria-hidden="true" />
                <span>
                  <span className="block font-semibold text-navy-900">Free delivery in Dedza town</span>
                  <span className="text-ink-muted">Nationwide courier dispatch is available.</span>
                </span>
              </li>
              <li className="flex items-start gap-3">
                <BadgeCheck className="mt-0.5 h-[18px] w-[18px] shrink-0 text-verdigris" aria-hidden="true" />
                <span>
                  <span className="block font-semibold text-navy-900">Pick up at our shop</span>
                  <span className="text-ink-muted">{address}</span>
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Sparkles className="mt-0.5 h-[18px] w-[18px] shrink-0 text-verdigris" aria-hidden="true" />
                <span>
                  <span className="block font-semibold text-navy-900">Opening hours</span>
                  <span className="text-ink-muted">{hours}</span>
                </span>
              </li>
            </ul>
            <p className="mt-3 border-t border-line pt-3 text-[11.5px] leading-relaxed text-ink-muted">
              Pay with Airtel Money, TNM Mpamba, bank transfer or cash at pickup. We confirm payment
              before printing.
            </p>
          </div>
        </section>

        {/* Support & contact */}
        <section className="mt-6" aria-labelledby="home-support">
          <h2
            id="home-support"
            className="font-display text-[18px] font-semibold tracking-tight text-navy-900"
          >
            {lang === "ny" ? "Thandizo" : "Need help?"}
          </h2>
          <div className="mt-2.5 rounded-xl border border-line bg-white p-4 shadow-sm">
            <p className="text-[12.5px] leading-relaxed text-ink-muted">
              Message us on WhatsApp during working hours. We can check your artwork, confirm prices
              or help you choose the right print options.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {whatsapp && (
                <a
                  href={waLink(whatsapp, helpMessage)}
                  target="_blank"
                  rel="noreferrer"
                  className="pp-btn-primary !min-h-10 !px-3.5 !text-[12.5px]"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  WhatsApp us
                </a>
              )}
              {phone && (
                <a href={`tel:${phone}`} className="pp-btn-secondary !min-h-10 !px-3.5 !text-[12.5px]">
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="font-mono tabular-nums">{phone}</span>
                </a>
              )}
            </div>
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3">
              <p className="text-[11.5px] text-ink-muted">
                Prime Printing · {address}
              </p>
              <LangToggle initialLang={lang} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
