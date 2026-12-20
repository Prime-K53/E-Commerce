import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatMWK } from "@/lib/money";
import { t, type Lang } from "@/lib/i18n";

export type CardProduct = {
  id: string;
  slug: string;
  nameEn: string;
  nameNy: string;
  descEn: string | null;
  descNy: string | null;
  image: string | null;
  basePrice: number;
  sku?: string | null;
  categoryName?: string | null;
};

export function ProductCard({
  product,
  lang,
  priority = false,
}: {
  product: CardProduct;
  lang: Lang;
  priority?: boolean;
}) {
  const name = lang === "ny" ? product.nameNy : product.nameEn;
  const desc = lang === "ny" ? product.descNy : product.descEn;
  const category = product.categoryName ?? null;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="pp-press group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-card shadow-sm active:border-line-strong"
    >
      <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-gradient-to-br from-[#ECEEEB] via-[#F1F2F0] to-[#DCE2E7]">
        {product.image ? (
          <img
            src={product.image}
            alt={name}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <>
            <div aria-hidden="true" className="pp-grid absolute inset-0" />
            <span
              aria-hidden="true"
              className="absolute -bottom-4 -right-1 font-display text-[64px] font-bold leading-none tracking-tight text-navy-900/10 select-none"
            >
              {name.slice(0, 2).toUpperCase()}
            </span>
            <div className="relative flex h-full w-full flex-col items-center justify-center gap-1.5 px-3">
              <span className="grid h-12 w-12 place-items-center rounded-lg bg-navy-900 font-display text-[17px] font-bold text-white shadow-sm">
                {name.slice(0, 2).toUpperCase()}
              </span>
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-subtle">
                Prime Printing
              </span>
            </div>
          </>
        )}
        {category && (
          <span className="absolute left-2 top-2 max-w-[calc(100%-1rem)] truncate rounded-md bg-white/92 px-2 py-0.5 text-[10px] font-semibold text-navy-900 shadow-sm backdrop-blur">
            {category}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3">
        <h3 className="line-clamp-2 min-h-[2.4em] font-display text-[14.5px] font-semibold leading-tight text-navy-900 transition-colors group-hover:text-verdigris">
          {name}
        </h3>
        <p className="mt-1 line-clamp-2 min-h-[2.4em] text-[11.5px] leading-snug text-ink-muted">
          {desc ?? ""}
        </p>
        <div className="mt-2.5 border-t border-line pt-2.5">
          <p className="flex items-baseline gap-1.5">
            <span className="text-[10px] leading-none text-ink-subtle">
              {t(lang, "product.from")}
            </span>
            <span className="font-mono text-[13px] font-semibold tabular-nums text-ink">
              {formatMWK(product.basePrice)}
            </span>
          </p>
          <span className="mt-2 flex min-h-9 w-full items-center justify-center gap-1 rounded-lg bg-navy-900 px-2.5 text-[12px] font-semibold text-white transition-colors group-hover:bg-navy-800">
            {t(lang, "common.configure")}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}
