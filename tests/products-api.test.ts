import { beforeEach, describe, expect, it } from "vitest";
import { GET } from "@/app/api/products/route";
import { ensureTestCatalog } from "./helpers";

beforeEach(async () => {
  await ensureTestCatalog();
});

describe("GET /api/products", () => {
  it("returns active products with option groups and value ids", async () => {
    const response = await GET(new Request("http://localhost/api/products"));
    expect(response.status).toBe(200);

    const data = (await response.json()) as {
      products: Array<{
        slug: string;
        basePrice: number;
        optionGroups: Array<{
          id: string;
          key: string;
          values: Array<{ id: string; labelEn: string; priceDelta: number }>;
        }>;
      }>;
    };

    const product = data.products.find((p) => p.slug === "test-cards");
    expect(product).toBeDefined();
    expect(product?.basePrice).toBe(10000);
    expect(product?.optionGroups[0]?.key).toBe("quantity");
    expect(product?.optionGroups[0]?.values[0]?.id).toBeTruthy();
    expect(product?.optionGroups[0]?.values[0]?.labelEn).toBe("100");
  });
});
