import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductConfigurator } from "@/components/product-configurator";
import { getProductBySlug } from "@/lib/catalog";
import { getLang } from "@/lib/lang";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found | Prime Printing" };

  const title = `${product.nameEn} | Prime Printing`;
  const description = product.descEn ?? `Order ${product.nameEn} from Prime Printing in Dedza, Malawi.`;
  return {
    title,
    description,
    openGraph: { title, description, type: "website" },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, lang] = await Promise.all([getProductBySlug(slug), getLang()]);
  if (!product) notFound();

  const name = lang === "ny" ? product.nameNy : product.nameEn;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-4 pt-3 sm:px-6 sm:pt-6 lg:py-8">
      <Link
        href="/shop"
        className="inline-flex min-h-10 items-center gap-1.5 text-[12.5px] font-medium text-ink-muted transition-colors hover:text-navy-900 dark:text-navy-100/70 dark:hover:text-white"
      >
        <span aria-hidden="true">←</span> {lang === "ny" ? "Katundu" : "Products"}
      </Link>

      <div className="mt-1">
        <ProductConfigurator product={product} lang={lang} />
      </div>

      <section className="mt-8 grid gap-3 sm:grid-cols-3 lg:mt-12">
        <div className="border border-line bg-card p-5 shadow-sm dark:border-navy-800 dark:bg-navy-900">
          <h2 className="font-display text-[17px] font-semibold text-navy-900 dark:text-white">
            {lang === "ny" ? "Uma phindi kufunika" : "What to know"}
          </h2>
          <ul className="mt-2 space-y-2 text-[13px] leading-relaxed text-ink-muted dark:text-navy-100/70">
            <li>{lang === "ny" ? "Zithunzi zokhala ndi ukara." : "Files are checked before printing."}</li>
            <li>{lang === "ny" ? "Kuperekera kwaulere mu Dedza." : "Free delivery within Dedza town."}</li>
            <li>{lang === "ny" ? "Mukamufunsa pa WhatsApp." : "We confirm on WhatsApp before printing."}</li>
          </ul>
        </div>
        <div className="border border-line bg-card p-5 shadow-sm dark:border-navy-800 dark:bg-navy-900">
          <h2 className="font-display text-[17px] font-semibold text-navy-900 dark:text-white">{name}</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-ink-muted dark:text-navy-100/70">
            {product.canvasWidthMm && product.canvasHeightMm
              ? `${product.canvasWidthMm} × ${product.canvasHeightMm} mm canvas`
              : "Custom size available — message us."}
          </p>
        </div>
        <div className="border border-line bg-card p-5 shadow-sm dark:border-navy-800 dark:bg-navy-900">
          <h2 className="font-display text-[17px] font-semibold text-navy-900 dark:text-white">
            {lang === "ny" ? "Kufunika kwa WhatsApp" : "WhatsApp"}
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-ink-muted dark:text-navy-100/70">
            Need a different size, quantity or deadline? Message us and we will quote you.
          </p>
        </div>
      </section>
    </div>
  );
}