import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getLang } from "@/lib/lang";
import { ProductCard } from "@/components/product-card";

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
    <div className="pp-screen mx-auto w-full max-w-6xl px-4 pb-6 pt-4 sm:px-6 sm:pt-8 lg:py-12">
      <Link
        href="/shop"
        className="inline-flex min-h-10 items-center gap-1.5 text-[12.5px] font-medium text-ink-muted transition-colors hover:text-navy-900"
      >
        <span aria-hidden="true">←</span> {lang === "ny" ? "Katundu" : "Products"}
      </Link>

      <div className="mt-2 border-b border-line pb-4 lg:mt-4 lg:pb-5">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-verdigris">
          {category.products.length} {category.products.length === 1 ? "product" : "products"}
        </p>
        <h1 className="mt-0.5 font-display text-[24px] font-semibold leading-tight tracking-tight text-navy-900 sm:text-[32px] lg:text-[40px]">
          {name}
        </h1>
        <p className="mt-1.5 max-w-3xl text-[12.5px] leading-relaxed text-ink-muted lg:text-[13.5px]">
          {category.descEn}
        </p>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 min-[340px]:grid-cols-2 md:grid-cols-3 md:gap-4 xl:grid-cols-4">
        {category.products.map((product) => (
          <ProductCard
            key={product.id}
            lang={lang}
            product={{
              id: product.id,
              slug: product.slug,
              nameEn: product.nameEn,
              nameNy: product.nameNy,
              descEn: product.descEn,
              descNy: product.descNy,
              image: product.image,
              basePrice: product.basePrice,
              sku: product.sku,
              categoryName: name,
            }}
          />
        ))}
      </div>

      {category.products.length === 0 && (
        <div className="mt-6 rounded-xl border border-dashed border-line-strong bg-white px-6 py-10 text-center">
          <p className="font-display text-[17px] font-semibold text-navy-900">
            No products in this category yet.
          </p>
          <p className="mt-1 text-[12.5px] text-ink-muted">
            Check back soon or browse the full shop.
          </p>
          <Link href="/shop" className="pp-btn-primary mt-4">
            Browse products
          </Link>
        </div>
      )}
    </div>
  );
}
