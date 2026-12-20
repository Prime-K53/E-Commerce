"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { PackageSearch, Search, X } from "lucide-react";
import { ProductCard, type CardProduct } from "./product-card";
import {
  CATALOG_SORTS,
  filterAndSortProducts,
  type CatalogSort,
} from "@/lib/catalog-filter";
import type { Lang } from "@/lib/i18n";
import { t } from "@/lib/i18n";

export type ShopCategory = {
  slug: string;
  nameEn: string;
  nameNy: string | null;
  count: number;
};

export type ShopProduct = CardProduct & {
  descNy: string | null;
  sortOrder: number;
  categorySlug: string | null;
};

export function ShopBrowser({
  products,
  categories,
  lang,
  initialQuery = "",
  initialCategory = "all",
  initialSort = "popular",
  focusSearch = false,
}: {
  products: ShopProduct[];
  categories: ShopCategory[];
  lang: Lang;
  initialQuery?: string;
  initialCategory?: string;
  initialSort?: CatalogSort;
  focusSearch?: boolean;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState<CatalogSort>(initialSort);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (focusSearch) searchRef.current?.focus();
  }, [focusSearch]);

  // Keep filters in the URL so a refresh or back navigation keeps them.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (category !== "all") params.set("category", category);
    if (sort !== "popular") params.set("sort", sort);
    const next = params.toString();
    window.history.replaceState(null, "", next ? `/shop?${next}` : "/shop");
  }, [query, category, sort]);

  const visible = useMemo(
    () =>
      filterAndSortProducts(products, {
        query,
        category,
        sort,
        lang,
      }),
    [products, query, category, sort, lang]
  );

  const activeCategory = categories.find((item) => item.slug === category);

  return (
    <section id="catalog" aria-label="Product catalogue" className="mt-4">
      {/* Search */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-subtle"
          aria-hidden="true"
        />
        <input
          ref={searchRef}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={lang === "ny" ? "Sakani katundu…" : "Search products, e.g. business cards"}
          aria-label={lang === "ny" ? "Sakani katundu" : "Search products"}
          className="pp-field !pl-10 !pr-10"
          enterKeyHint="search"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              searchRef.current?.focus();
            }}
            aria-label="Clear search"
            className="absolute right-1 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-navy-900"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Category chips */}
      <div
        className="pp-hide-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1"
        role="group"
        aria-label="Filter by category"
      >
        <button
          type="button"
          onClick={() => setCategory("all")}
          aria-pressed={category === "all"}
          className={`min-h-10 shrink-0 rounded-full border px-3.5 text-[12.5px] font-semibold transition-colors ${
            category === "all"
              ? "border-navy-900 bg-navy-900 text-white"
              : "border-line bg-white text-ink hover:border-line-strong"
          }`}
        >
          {lang === "ny" ? "Zonse" : "All"}
        </button>
        {categories.map((item) => {
          const active = category === item.slug;
          const label = lang === "ny" && item.nameNy ? item.nameNy : item.nameEn;
          return (
            <button
              key={item.slug}
              type="button"
              onClick={() => setCategory(item.slug)}
              aria-pressed={active}
              className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[12.5px] font-semibold transition-colors ${
                active
                  ? "border-navy-900 bg-navy-900 text-white"
                  : "border-line bg-white text-ink hover:border-line-strong"
              }`}
            >
              {label}
              <span
                className={`font-mono text-[10.5px] tabular-nums ${
                  active ? "text-white/70" : "text-ink-subtle"
                }`}
              >
                {item.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Results meta + sort */}
      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="min-w-0 truncate text-[12px] text-ink-muted" aria-live="polite">
          <span className="font-semibold text-ink">{visible.length}</span>{" "}
          {visible.length === 1
            ? lang === "ny"
              ? "chinthu"
              : "product"
            : lang === "ny"
              ? "zinthu"
              : "products"}
          {activeCategory
            ? ` · ${lang === "ny" && activeCategory.nameNy ? activeCategory.nameNy : activeCategory.nameEn}`
            : ""}
        </p>
        <label className="flex shrink-0 items-center gap-2">
          <span className="sr-only">Sort products</span>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as CatalogSort)}
            className="min-h-10 rounded-lg border border-line bg-white px-2.5 text-[12px] font-medium text-ink focus:border-verdigris focus:outline-none"
          >
            {CATALOG_SORTS.map((option) => (
              <option key={option.value} value={option.value}>
                {lang === "ny" ? option.labelNy : option.labelEn}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Product grid: 1 column only on very narrow screens, 2 columns on phones. */}
      {visible.length > 0 ? (
        <div className="mt-3 grid grid-cols-1 gap-3 min-[340px]:grid-cols-2 md:grid-cols-3 md:gap-4 xl:grid-cols-4">
          {visible.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              lang={lang}
              priority={index < 2}
            />
          ))}
        </div>
      ) : (
        <div className="mt-6 flex flex-col items-center rounded-xl border border-dashed border-line-strong bg-white px-6 py-10 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-surface-muted text-ink-subtle">
            <PackageSearch className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="mt-3 font-display text-[17px] font-semibold text-navy-900">
            {lang === "ny" ? "Palibe katundu wopezeka" : "No matching products"}
          </p>
          <p className="mt-1 max-w-xs text-[12.5px] text-ink-muted">
            Try a different search word or choose another category.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("all");
              setSort("popular");
            }}
            className="pp-btn-secondary mt-4"
          >
            Clear filters
          </button>
        </div>
      )}

      <p className="mt-5 text-center text-[12px] text-ink-muted">
        Need something custom?{" "}
        <Link href="/request-quote" className="font-semibold text-verdigris underline underline-offset-2">
          Request a quote
        </Link>
      </p>
    </section>
  );
}
