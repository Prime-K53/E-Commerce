import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { filterAndSortProducts, type FilterableProduct } from "@/lib/catalog-filter";

type WebManifest = {
  name: string;
  short_name: string;
  display: string;
  start_url: string;
  scope: string;
  theme_color: string;
  background_color: string;
  orientation: string;
  icons?: { src: string; sizes: string; purpose?: string }[];
  shortcuts?: { url: string }[];
};

const manifest = (): WebManifest =>
  JSON.parse(readFileSync(path.join(process.cwd(), "public", "manifest.webmanifest"), "utf8"));

const PRODUCTS: FilterableProduct[] = [
  {
    slug: "business-cards",
    nameEn: "Business Cards",
    nameNy: "Makalata a Bizinesi",
    descEn: "Full-colour cards on dense art board",
    sku: "PP-BC-400",
    basePrice: 12000,
    sortOrder: 1,
    categorySlug: "custom-printing",
    categoryName: "Custom Printing",
  },
  {
    slug: "flyers",
    nameEn: "Flyers",
    nameNy: "Mapepala Ofalitsa",
    descEn: "Promotional flyers for events and shops",
    sku: "PP-FL-200",
    basePrice: 8000,
    sortOrder: 2,
    categorySlug: "printing-services",
    categoryName: "Printing Services",
  },
  {
    slug: "posters",
    nameEn: "Posters",
    nameNy: "Mapositala",
    descEn: "Large posters up to A0",
    sku: "PP-PO-100",
    basePrice: 6000,
    sortOrder: 3,
    categorySlug: "printing-services",
    categoryName: "Printing Services",
  },
  {
    slug: "event-cards",
    nameEn: "Event Cards",
    nameNy: "Makalata a Mwambo",
    descEn: "Wedding and event invitations",
    sku: "PP-EC-300",
    basePrice: 18000,
    sortOrder: 4,
    categorySlug: "custom-printing",
    categoryName: "Custom Printing",
  },
];

describe("catalogue search, filtering and sorting", () => {
  it("returns all products in sort order by default", () => {
    expect(filterAndSortProducts(PRODUCTS).map((p) => p.slug)).toEqual([
      "business-cards",
      "flyers",
      "posters",
      "event-cards",
    ]);
  });

  it("searches by product name", () => {
    expect(filterAndSortProducts(PRODUCTS, { query: "flyer" }).map((p) => p.slug)).toEqual([
      "flyers",
    ]);
  });

  it("searches by description and SKU", () => {
    expect(filterAndSortProducts(PRODUCTS, { query: "wedding" }).map((p) => p.slug)).toEqual([
      "event-cards",
    ]);
    expect(filterAndSortProducts(PRODUCTS, { query: "pp-po-100" }).map((p) => p.slug)).toEqual([
      "posters",
    ]);
  });

  it("searches Chichewa names when browsing in Chichewa", () => {
    expect(filterAndSortProducts(PRODUCTS, { query: "mapositala" }).map((p) => p.slug)).toEqual([
      "posters",
    ]);
  });

  it("filters by category", () => {
    expect(
      filterAndSortProducts(PRODUCTS, { category: "custom-printing" }).map((p) => p.slug)
    ).toEqual(["business-cards", "event-cards"]);
    expect(filterAndSortProducts(PRODUCTS, { category: "all" })).toHaveLength(4);
  });

  it("combines category and search", () => {
    expect(
      filterAndSortProducts(PRODUCTS, { category: "printing-services", query: "a0" }).map(
        (p) => p.slug
      )
    ).toEqual(["posters"]);
  });

  it("sorts by integer price without floating-point drift", () => {
    expect(
      filterAndSortProducts(PRODUCTS, { sort: "price-asc" }).map((p) => p.slug)
    ).toEqual(["posters", "flyers", "business-cards", "event-cards"]);
    expect(
      filterAndSortProducts(PRODUCTS, { sort: "price-desc" }).map((p) => p.slug)
    ).toEqual(["event-cards", "business-cards", "flyers", "posters"]);
  });

  it("sorts by name in the active language", () => {
    expect(filterAndSortProducts(PRODUCTS, { sort: "name" }).map((p) => p.slug)).toEqual([
      "business-cards",
      "event-cards",
      "flyers",
      "posters",
    ]);
    expect(
      filterAndSortProducts(PRODUCTS, { sort: "name", lang: "ny" }).map((p) => p.slug)
    ).toEqual(["business-cards", "event-cards", "flyers", "posters"]);
  });

  it("returns an empty list when nothing matches", () => {
    expect(filterAndSortProducts(PRODUCTS, { query: "no-such-product" })).toEqual([]);
  });

  it("does not mutate the input array", () => {
    const copy = [...PRODUCTS];
    filterAndSortProducts(PRODUCTS, { sort: "price-asc" });
    expect(PRODUCTS).toEqual(copy);
  });
});

describe("PWA manifest", () => {
  it("describes an installable standalone shopping app", () => {
    const config = manifest();
    expect(config.name).toContain("Prime Printing");
    expect(config.short_name).toBe("Prime Printing");
    expect(config.display).toBe("standalone");
    expect(config.start_url).toBe("/");
    expect(config.scope).toBe("/");
    expect(config.theme_color).toBe("#102a43");
    expect(config.background_color).toBe("#f8f9f7");
    expect(config.orientation).toBe("portrait-primary");
  });

  it("provides 192px, 512px and maskable icons", () => {
    const icons = manifest().icons ?? [];
    expect(icons).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ src: "/icons/icon-192.png", sizes: "192x192" }),
        expect.objectContaining({ src: "/icons/icon-512.png", sizes: "512x512" }),
        expect.objectContaining({
          src: "/icons/icon-maskable-512.png",
          sizes: "512x512",
          purpose: "maskable",
        }),
      ])
    );
  });

  it("offers shortcuts for shopping, tracking and basket", () => {
    const urls = (manifest().shortcuts ?? []).map((shortcut) => shortcut.url);
    expect(urls).toEqual(expect.arrayContaining(["/shop", "/track", "/cart"]));
  });
});
