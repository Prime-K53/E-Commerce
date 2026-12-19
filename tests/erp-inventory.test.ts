import { describe, expect, it } from "vitest";
import { fetchErpInventory, normalizeErpCatalog } from "@/lib/erp-inventory";

const catalog = [
  {
    id: "p1",
    name: "Business Cards",
    sku: "BC-001",
    unit: "pack",
    type: "Product",
    description: "Premium cards",
    price: 12000,
    quantity: 0,
    category: "Printing",
    status: "Active",
    variants: [
      {
        id: "v1",
        productId: "p1",
        name: "Standard",
        sku: "BC-001-A",
        attributes: { size: "90x50" },
        sellingPrice: 12000,
        costPrice: 4000,
        stock: 120,
        active: true,
      },
      {
        id: "v2",
        productId: "p1",
        name: "Gloss",
        sku: "BC-001-B",
        attributes: {},
        sellingPrice: 15000,
        costPrice: 5000,
        stock: 0,
        active: true,
      },
    ],
  },
  {
    id: "p2",
    name: "Flyers",
    sku: "FL-001",
    unit: "stack",
    type: "Stationery",
    description: null,
    price: 8000,
    quantity: 40,
    category: "Paper",
    status: "Active",
  },
  {
    id: "p3",
    name: "Wedding Invites",
    sku: null,
    unit: "pack",
    type: "Product",
    description: null,
    price: 0,
    quantity: 3,
    category: "Printing",
    status: "Active",
    variants: [
      {
        id: "v3",
        productId: "p3",
        name: "Silver",
        sku: null,
        attributes: null,
        sellingPrice: 9000,
        costPrice: 3000,
        stock: 5,
        active: false,
      },
      {
        id: "v4",
        productId: "p3",
        name: "Gold",
        sku: "WI-002",
        attributes: {},
        sellingPrice: 11000,
        costPrice: 4000,
        stock: 0,
        active: true,
      },
    ],
  },
  {
    id: "p4",
    name: "Printing Service",
    sku: "SV-001",
    unit: "job",
    type: "Service",
    description: null,
    price: 5000,
    quantity: 0,
    category: "Services",
    status: "Active",
  },
];

describe("ERP inventory normalization", () => {
  it("normalizes items, variants, stock and warnings", () => {
    const result = normalizeErpCatalog(catalog);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.itemCount).toBe(4);
    expect(result.variantCount).toBe(4);
    expect(result.summary.byType).toEqual({
      Product: 2,
      Stationery: 1,
      Service: 1,
    });
    expect(result.summary.itemsWithVariants).toBe(2);
    expect(result.summary.outOfStockItems).toBe(2);
    expect(result.summary.itemsWithNoAvailableVariant).toBe(1);
    expect(result.summary.missingItemSku).toBe(1);
    expect(result.summary.missingVariantSku).toBe(1);
    expect(result.summary.inactiveVariants).toBe(1);

    const businessCards = result.items.find((item) => item.sku === "BC-001");
    expect(businessCards).toBeDefined();
    expect(businessCards?.activeVariantStock).toBe(120);
    expect(businessCards?.variants).toHaveLength(2);
    expect(businessCards?.variants[1]?.stock).toBe(0);

    const weddingInvites = result.items.find((item) => item.name === "Wedding Invites");
    expect(weddingInvites?.variants.some((variant) => !variant.active)).toBe(true);
    expect(weddingInvites?.activeVariantStock).toBe(0);

    const warningText = result.warnings.join("\n");
    expect(warningText).toContain("Missing item SKU");
    expect(warningText).toContain("All active variants are out of stock");
    expect(warningText).toContain("inactive variant(s)");
  });

  it("rejects a non-array catalog response", () => {
    const result = normalizeErpCatalog({ items: catalog });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("PARSE");
    expect(result.error).toContain("expected an array");
  });
});

describe("ERP inventory fetch", () => {
  it("logs in, calls the catalog and returns a normalized report", async () => {
    const calls: string[] = [];
    const fetchImpl = (async (input: RequestInfo | URL) => {
      const url = String(input);
      calls.push(url);
      if (url.endsWith("/api/portal/auth/login-password")) {
        return new Response(JSON.stringify({ access_token: "access", refresh_token: "refresh" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/api/portal/catalog")) {
        return new Response(JSON.stringify(catalog), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ error: "not found" }), { status: 404 });
    }) as typeof fetch;

    const result = await fetchErpInventory({
      apiUrl: "http://erp.test/api",
      email: "test@example.com",
      password: "password",
      fetchImpl,
      timeoutMs: 1000,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(calls).toEqual([
      "http://erp.test/api/portal/auth/login-password",
      "http://erp.test/api/portal/catalog",
    ]);
    expect(result.endpoint).toBe("http://erp.test/api/portal/catalog");
    expect(result.itemCount).toBe(4);
    expect(result.variantCount).toBe(4);
  });
});