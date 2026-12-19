import type { OptionGroup, OptionValue, Product } from "@prisma/client";

export type Selection = Record<string, string>; // groupId -> valueId

export type ProductWithOptions = Product & {
  optionGroups: (OptionGroup & { values: OptionValue[] })[];
};

export function resolveSelection(
  product: ProductWithOptions,
  selection: Selection = {}
): { values: OptionValue[]; selection: Selection } | null {
  const resolved: Selection = {};
  const values: OptionValue[] = [];

  for (const group of product.optionGroups) {
    const selectedId = selection[group.id];
    const chosen = selectedId
      ? group.values.find((v) => v.id === selectedId)
      : undefined;

    if (chosen) {
      resolved[group.id] = chosen.id;
      values.push(chosen);
      continue;
    }

    if (group.required) return null;

    const fallback = group.values.find((v) => v.isDefault) ?? group.values[0] ?? null;
    if (!fallback) continue;
    resolved[group.id] = fallback.id;
    values.push(fallback);
  }

  return { values, selection: resolved };
}

export function priceFor(product: ProductWithOptions, selection: Selection = {}): number {
  const resolved = resolveSelection(product, selection);
  if (!resolved) return 0;
  return product.basePrice + resolved.values.reduce((sum, v) => sum + v.priceDelta, 0);
}

export function optionsSummary(
  product: ProductWithOptions,
  selection: Selection = {},
  lang: "en" | "ny" = "en"
): string {
  const resolved = resolveSelection(product, selection);
  if (!resolved) return "";
  return resolved.values
    .map((v) => (lang === "ny" ? v.labelNy : v.labelEn))
    .join(" · ");
}

export function optionsDetail(
  product: ProductWithOptions,
  selection: Selection = {},
  lang: "en" | "ny" = "en"
): { key: string; labelEn: string; labelNy: string }[] {
  const resolved = resolveSelection(product, selection);
  if (!resolved) return [];
  return product.optionGroups
    .map((group) => {
      const value = resolved.values.find((v) => v.groupId === group.id);
      return value
        ? { key: group.key, labelEn: value.labelEn, labelNy: value.labelNy }
        : null;
    })
    .filter((b): b is { key: string; labelEn: string; labelNy: string } => b !== null);
}