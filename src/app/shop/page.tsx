import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { db } from "@/lib/db";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { formatMWK } from "@/lib/money";

export const metadata = { title: "Shop | Prime Printing" };

export default async function ShopPage() {
  const lang = await getLang();
  const products = await db.product.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    include: { category: true },
  });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="flex items-end justify-between gap-4">
        <div>
          <span className="mb-3 block h-1 w-10 rounded-full bg-accent-500" />
          <h1 className="text-3xl font-semibold tracking-tight text-navy-900 dark:text-white sm:text-4xl">
            Shop
          </h1>
          <p className="mt-2 text-sm text-muted dark:text-navy-100/70">
            Premium printing, stationery and custom work for homes, schools, offices and businesses.
          </p>
        </div>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => {
          const name = lang === "ny" ? product.nameNy : product.nameEn;
          return (
            <Link
              key={product.id}
              href={`/products/${product.slug}`}
              className="group rounded-2xl border border-line bg-card p-5 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md dark:border-navy-800 dark:bg-navy-900"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold leading-tight text-navy-900 dark:text-white">
                    {name}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-blue-600 dark:text-blue-400">
                    {product.category?.nameEn ?? "Printing"}
                  </p>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-navy-900 dark:group-hover:text-white" />
              </div>
              <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted dark:text-navy-100/70">
                {lang === "ny" ? product.descNy : product.descEn}
              </p>
              <p className="mt-4 text-sm font-semibold text-navy-900 dark:text-white">
                {t(lang, "product.from")}{" "}
                <span className="text-blue-600 dark:text-blue-400">{formatMWK(product.basePrice)}</span>
              </p>
            </Link>
          );
        })}
      </div>

      {products.length === 0 && (
        <p className="mt-10 rounded-xl border border-line p-8 text-center text-sm text-muted dark:border-navy-800">
          No products are available right now.
        </p>
      )}
    </div>
  );
}
