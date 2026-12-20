import { db } from "@/lib/db";
import { getLang } from "@/lib/lang";
import { ShopBrowser, type ShopCategory, type ShopProduct } from "@/components/shop-browser";
import { CATALOG_SORTS, type CatalogSort } from "@/lib/catalog-filter";

export const metadata = { title: "Shop | Prime Printing" };

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; sort?: string; focus?: string }>;
}) {
  const [{ q, category, sort, focus }, lang] = await Promise.all([searchParams, getLang()]);

  const [products, categories] = await Promise.all([
    db.product.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: { category: true },
    }),
    db.category.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { products: { where: { isActive: true } } } } },
    }),
  ]);

  const shopProducts: ShopProduct[] = products.map((product) => ({
    id: product.id,
    slug: product.slug,
    nameEn: product.nameEn,
    nameNy: product.nameNy,
    descEn: product.descEn,
    descNy: product.descNy,
    image: product.image,
    basePrice: product.basePrice,
    sku: product.sku,
    categoryName: product.category?.nameEn ?? null,
    categorySlug: product.category?.slug ?? null,
    sortOrder: product.sortOrder,
  }));

  const shopCategories: ShopCategory[] = categories.map((item) => ({
    slug: item.slug,
    nameEn: item.nameEn,
    nameNy: item.nameNy,
    count: item._count.products,
  }));

  const initialSort = CATALOG_SORTS.some((option) => option.value === sort)
    ? (sort as CatalogSort)
    : "popular";
  const initialCategory =
    category && shopCategories.some((item) => item.slug === category) ? category : "all";

  return (
    <div className="pp-screen mx-auto w-full max-w-6xl px-4 pb-6 pt-4 sm:px-6 sm:pt-8 lg:py-12">
      <div className="lg:border-b lg:border-line lg:pb-5">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-verdigris">
          Prime Printing catalogue
        </p>
        <h1 className="mt-0.5 font-display text-[24px] font-semibold leading-tight tracking-tight text-navy-900 sm:text-[32px] lg:text-[40px]">
          {lang === "ny" ? "Katundu" : "Products"}
        </h1>
        <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted lg:mt-2 lg:max-w-2xl lg:text-[13.5px]">
          Premium printing, stationery and custom work for homes, schools, offices and businesses.
        </p>
      </div>

      <ShopBrowser
        products={shopProducts}
        categories={shopCategories}
        lang={lang}
        initialQuery={q ?? ""}
        initialCategory={initialCategory}
        initialSort={initialSort}
        focusSearch={focus === "search"}
      />
    </div>
  );
}
