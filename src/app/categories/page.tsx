import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { db } from "@/lib/db";
import { getLang } from "@/lib/lang";

export const metadata = { title: "Categories | Prime Printing" };

export default async function CategoriesPage() {
  const lang = await getLang();
  const categories = await db.category.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
    include: { products: { where: { isActive: true } } },
  });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="border-b border-line pb-5">
        <span className="mb-3 block h-1 w-10 bg-ochre-400" />
        <h1 className="font-display text-[32px] font-semibold leading-tight tracking-tight text-navy-900 dark:text-white sm:text-[40px]">
          Categories
        </h1>
        <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-ink-muted dark:text-navy-100/70">
          Browse printing services, custom work, bulk printing and stationery by category.
        </p>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => {
          const name = lang === "ny" && category.nameNy ? category.nameNy : category.nameEn;
          return (
            <Link
              key={category.id}
              href={`/categories/${category.slug}`}
              className="group flex h-full flex-col border border-line bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-sm dark:border-navy-800 dark:bg-navy-900"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="font-mono text-[10.5px] tabular-nums text-ink-subtle dark:text-navy-100/50">
                  {String(category.products.length).padStart(2, "0")}
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-navy-900 dark:group-hover:text-white" />
              </div>
              <h2 className="mt-4 font-display text-[20px] font-semibold leading-tight text-navy-900 transition-colors group-hover:text-verdigris dark:text-white dark:group-hover:text-blue-300">
                {name}
              </h2>
              <p className="mt-2 flex-1 text-[13px] leading-relaxed text-ink-muted dark:text-navy-100/70">
                {category.descEn}
              </p>
              <p className="mt-4 text-[11.5px] font-medium text-verdigris dark:text-blue-300">
                {category.products.length} product{category.products.length === 1 ? "" : "s"}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}