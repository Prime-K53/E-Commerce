import { describe, expect, it } from "vitest";
import { priceFor, resolveSelection, type ProductWithOptions } from "@/lib/pricing";

const product = {
  id: "p1",
  slug: "test-cards",
  nameEn: "Test Cards",
  nameNy: "Makalata ya Test",
  basePrice: 1000,
  isActive: true,
  sortOrder: 0,
  image: null,
  descEn: null,
  descNy: null,
  canvasWidthMm: 90,
  canvasHeightMm: 50,
  optionGroups: [
    {
      id: "g1",
      productId: "p1",
      key: "quantity",
      nameEn: "Quantity",
      nameNy: "Chiwerengero",
      required: true,
      sortOrder: 0,
      values: [
        { id: "v1", groupId: "g1", labelEn: "100", labelNy: "100", priceDelta: 0, isDefault: true, sortOrder: 0 },
        { id: "v2", groupId: "g1", labelEn: "250", labelNy: "250", priceDelta: 500, isDefault: false, sortOrder: 1 },
      ],
    },
    {
      id: "g2",
      productId: "p1",
      key: "paper",
      nameEn: "Paper",
      nameNy: "Pepala",
      required: false,
      sortOrder: 1,
      values: [
        { id: "v3", groupId: "g2", labelEn: "Standard", labelNy: "Y", priceDelta: 0, isDefault: true, sortOrder: 0 },
      ],
    },
  ],
} as unknown as ProductWithOptions;

describe("pricing", () => {
  it("adds option deltas", () => {
    expect(priceFor(product, { g1: "v1" })).toBe(1000);
    expect(priceFor(product, { g1: "v2" })).toBe(1500);
  });

  it("defaults optional groups", () => {
    expect(resolveSelection(product, { g1: "v1" })?.values).toHaveLength(2);
    expect(priceFor(product, { g1: "v1" })).toBe(1000);
  });

  it("rejects missing required groups", () => {
    expect(resolveSelection(product, {})).toBeNull();
  });
});