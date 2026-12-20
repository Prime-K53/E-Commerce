/**
 * Catalogue browsing helpers. Pure functions so search, category filtering and
 * sorting stay consistent between the mobile and desktop views.
 * Prices are whole Malawi Kwacha (integers), so comparison is exact.
 */
export type CatalogSort = "popular" | "price-asc" | "price-desc" | "name";

export type FilterableProduct = {
  slug: string;
  nameEn: string;
  nameNy?: string | null;
  descEn?: string | null;
  descNy?: string | null;
  sku?: string | null;
  basePrice: number;
  sortOrder?: number;
  categorySlug?: string | null;
  categoryName?: string | null;
};

export type CatalogFilter = {
  query?: string;
  category?: string;
  sort?: CatalogSort;
  lang?: "en" | "ny";
};

export const CATALOG_SORTS: { value: CatalogSort; labelEn: string; labelNy: string }[] = [
  { value: "popular", labelEn: "Popular", labelNy: "Zotchuka" },
  { value: "price-asc", labelEn: "Price: low to high", labelNy: "Mtengo: wotsika" },
  { value: "price-desc", labelEn: "Price: high to low", labelNy: "Mtengo: wokwera" },
  { value: "name", labelEn: "Name A–Z", labelNy: "Dzina A–Z" },
];

export function normalizeQuery(value: string | null | undefined): string {
  return (value ?? "").trim().toLowerCase();
}

export function filterAndSortProducts<T extends FilterableProduct>(
  products: readonly T[],
  filter: CatalogFilter = {}
): T[] {
  const query = normalizeQuery(filter.query);
  const category = filter.category && filter.category !== "all" ? filter.category : "";

  const filtered = products.filter((product) => {
    if (category && product.categorySlug !== category) return false;
    if (!query) return true;
    const haystack = [
      product.nameEn,
      product.nameNy ?? "",
      product.descEn ?? "",
      product.descNy ?? "",
      product.sku ?? "",
      product.categoryName ?? "",
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(query);
  });

  const sorted = [...filtered];
  switch (filter.sort ?? "popular") {
    case "price-asc":
      sorted.sort((a, b) => a.basePrice - b.basePrice || a.nameEn.localeCompare(b.nameEn));
      break;
    case "price-desc":
      sorted.sort((a, b) => b.basePrice - a.basePrice || a.nameEn.localeCompare(b.nameEn));
      break;
    case "name":
      sorted.sort((a, b) =>
        (filter.lang === "ny" ? a.nameNy || a.nameEn : a.nameEn).localeCompare(
          filter.lang === "ny" ? b.nameNy || b.nameEn : b.nameEn
        )
      );
      break;
    default:
      sorted.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.nameEn.localeCompare(b.nameEn));
  }
  return sorted;
}
