import type { OptionGroup, OptionValue, Product } from "@prisma/client";
import { db } from "./db";
import { priceFor, resolveSelection, optionsSummary, optionsDetail, type ProductWithOptions, type Selection } from "./pricing";

export type { ProductWithOptions, Selection };

const productInclude = {
  optionGroups: {
    orderBy: { sortOrder: "asc" as const },
    include: { values: { orderBy: { sortOrder: "asc" as const } } },
  },
};

export async function getActiveProducts(): Promise<ProductWithOptions[]> {
  return db.product.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    include: productInclude,
  });
}

export async function getAllProducts(): Promise<ProductWithOptions[]> {
  return db.product.findMany({
    orderBy: { sortOrder: "asc" },
    include: productInclude,
  });
}

export async function getProductBySlug(slug: string): Promise<ProductWithOptions | null> {
  return db.product.findUnique({ where: { slug }, include: productInclude });
}

export async function getProductById(id: string): Promise<ProductWithOptions | null> {
  return db.product.findUnique({ where: { id }, include: productInclude });
}

export { priceFor, resolveSelection, optionsSummary, optionsDetail };