// Prime Printing — non-destructive catalogue sync.
//
// Upserts the catalogue from prisma/catalog-data.mjs (generated from the Vite
// storefront's src/data/catalog.ts) into this database: products by slug,
// their option groups/values (replaced per product), and shop settings.
// Orders, customers and all other data are untouched. Products that exist
// only in this database are left as-is and reported.
//
// Usage: node prisma/sync-catalog.mjs
// Back up dev.db first (npm run db:backup) if in doubt.

import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import pkg from "@prisma/client";
import { CATALOG_PRODUCTS, CATALOG_SETTINGS } from "./catalog-data.mjs";

const { PrismaClient } = pkg;
const db = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? "file:./dev.db" }),
});

async function main() {
  const categories = await db.category.findMany({ select: { id: true, slug: true } });
  const categoryIdBySlug = new Map(categories.map((c) => [c.slug, c.id]));

  const summary = await db.$transaction(async (tx) => {
    let groupsCreated = 0;
    for (const p of CATALOG_PRODUCTS) {
      const { groups, categorySlug, specs, ...data } = p;
      const fields = {
        ...data,
        specs: specs?.length ? JSON.stringify(specs) : null,
        isActive: true,
        categoryId: categoryIdBySlug.get(categorySlug) ?? null,
      };
      const product = await tx.product.upsert({
        where: { slug: p.slug },
        create: fields,
        update: fields,
      });
      await tx.optionGroup.deleteMany({ where: { productId: product.id } });
      for (const gr of groups) {
        await tx.optionGroup.create({
          data: {
            productId: product.id,
            key: gr.key,
            nameEn: gr.nameEn,
            nameNy: gr.nameNy,
            required: true,
            values: {
              create: gr.values.map((v, i) => ({
                labelEn: v.labelEn,
                labelNy: v.labelNy,
                priceDelta: v.priceDelta,
                isDefault: v.isDefault ?? i === 0,
                sortOrder: i,
              })),
            },
          },
        });
        groupsCreated += 1;
      }
      console.log(`synced ${product.slug} — from MK ${product.basePrice}`);
    }

    for (const [key, value] of Object.entries(CATALOG_SETTINGS)) {
      await tx.setting.upsert({ where: { key }, create: { key, value }, update: { value } });
    }

    const extra = await tx.product.count({
      where: { slug: { notIn: CATALOG_PRODUCTS.map((p) => p.slug) } },
    });
    return { products: CATALOG_PRODUCTS.length, groups: groupsCreated, extra };
  });

  console.log(
    `\nSync complete: ${summary.products} products, ${summary.groups} option groups, ` +
      `${Object.keys(CATALOG_SETTINGS).length} settings. ` +
      `${summary.extra} product(s) only in this database left untouched. Orders/customers untouched.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
