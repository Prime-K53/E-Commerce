import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { db } from "@/lib/db";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { formatMWK } from "@/lib/money";

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lang = await getLang();
  const category = await db.category.findUnique({
    where: { slug },
    include: { products: { where: { isActive: true }, orderBy: { sortOrder: "asc" } } },
  });
  if (!category) notFound();

  const name = lang === "ny" && category.nameNy ? category.nameNy : category.nameEn;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href="/categories"
        className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-ink-muted transition-colors hover:text-navy-900 dark:text-navy-100/70 dark:hover:text-white"
      >
        <span aria-hidden="true">←</span> Categories
      </Link>

      <div className="mt-5 border-b border-line pb-5">
        <span className="mb-3 block h-1 w-10 bg-ochre-400" />
        <h1 className="font-display text-[32px] font-semibold leading-tight tracking-tight text-navy-900 dark:text-white sm:text-[40px]">
          {name}
        </h1>
        <p className="mt-2 max-w-3xl text-[13.5px] leading-relaxed text-ink-muted dark:text-navy-100/70">
          {category.descEn}
        </p>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {category.products.map((product) => {
          const productName = lang === "ny" ? product.nameNy : product.nameEn;
          return (
            <Link
              key={product.id}
              href={`/products/${product.slug}`}
              className="group flex h-full flex-col border border-line bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-sm dark:border-navy-800 dark:bg-navy-900"
            >
              <div className="relative flex h-36 shrink-0 items-center justify-center overflow-hidden border-b border-line bg-gradient-to-br from-[#ECEEEB] via-[#F1F2F0] to-[#DCE2E7] dark:border-navy-800">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={productName}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <>
                    <div aria-hidden="true" className="pp-grid absolute inset-0" />
                    <span className="relative font-display text-xl font-semibold tracking-tight text-navy-900/70 dark:text-navy-100/70">
                      {productName.slice(0, 2).toUpperCase()}
                    </span>
                  </>
                )}
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h2 className="font-display text-[17px] font-semibold leading-tight text-navy-900 transition-colors group-hover:text-verdigris dark:text-white dark:group-hover:text-blue-300">
                  {productName}
                </h2>
                <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-snug text-ink-muted dark:text-navy-100/70">
                  {lang === "ny" ? product.descNy : product.descEn}
                </p>
                <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3 dark:border-navy-800">
                  <p className="text-[11px] text-ink-subtle dark:text-navy-100/60">
                    {t(lang, "product.from")}{" "}
                    <span className="font-mono text-[13px] font-semibold text-navy-900 tabular-nums dark:text-white">
                      {formatMWK(product.basePrice)}
                    </span>
                  </p>
                  <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-navy-900 dark:text-white">
                    Configure
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {category.products.length === 0 && (
        <div className="mt-10 border border-dashed border-line-strong bg-white px-6 py-12 text-center dark:border-navy-700 dark:bg-navy-900">
          <p className="font-display text-[18px] font-semibold text-navy-900 dark:text-white">
            No products in this category yet.
          </p>
          <p className="mt-1 text-[13px] text-ink-muted dark:text-navy-100/70">
            Check back soon or browse the full shop.
          </p>
        </div>
      )}
    </div>
  );
}