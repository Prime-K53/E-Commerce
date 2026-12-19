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
      <span className="mb-3 block h-1 w-10 rounded-full bg-accent-500" />
      <h1 className="text-3xl font-semibold tracking-tight text-navy-900 dark:text-white sm:text-4xl">
        Categories
      </h1>
      <p className="mt-2 text-sm text-muted dark:text-navy-100/70">
        Browse printing services, custom work, bulk printing and stationery by category.
      </p>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/categories/${category.slug}`}
            className="group rounded-2xl border border-line bg-card p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md dark:border-navy-800 dark:bg-navy-900"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-semibold text-navy-900 dark:text-white">
                {lang === "ny" && category.nameNy ? category.nameNy : category.nameEn}
              </h2>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-navy-900 dark:group-hover:text-white" />
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted dark:text-navy-100/70">
              {category.descEn}
            </p>
            <p className="mt-4 text-xs font-medium text-blue-600 dark:text-blue-400">
              {category.products.length} product{category.products.length === 1 ? "" : "s"}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
