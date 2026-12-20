// Prime Printing — seed data. WARNING: resets catalog, orders and settings.
// Run AFTER `npx prisma db push`:   node prisma/seed.mjs
// Catalogue/pricing source of truth: prisma/catalog-data.mjs (generated from
// the Vite storefront catalogue). For non-destructive catalogue updates that
// preserve orders/customers, use prisma/sync-catalog.mjs instead.

import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import pkg from "@prisma/client";
import { CATALOG_PRODUCTS, CATALOG_SETTINGS } from "./catalog-data.mjs";

const { PrismaClient } = pkg;
const db = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? "file:./dev.db" }),
});

async function main() {
await db.orderEvent.deleteMany();
  await db.orderItem.deleteMany();
  await db.order.deleteMany();
  await db.idempotencyKey.deleteMany();
  await db.adminAudit.deleteMany();
  await db.counter.upsert({
    where: { name: "orderNo" },
    create: { name: "orderNo", value: 0 },
    update: { value: 0 },
  });
  await db.optionValue.deleteMany();
  await db.optionGroup.deleteMany();
  await db.product.deleteMany();
  await db.setting.deleteMany();

  const categoryIdBySlug = new Map(
    (await db.category.findMany({ select: { id: true, slug: true } })).map((c) => [c.slug, c.id]),
  );

  for (const p of CATALOG_PRODUCTS) {
    const { groups, categorySlug, specs, ...data } = p;
    const created = await db.product.create({
      data: {
        ...data,
        categoryId: categoryIdBySlug.get(categorySlug) ?? null,
        specs: specs?.length ? JSON.stringify(specs) : undefined,
        isActive: true,
        optionGroups: {
          create: groups.map((gr) => ({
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
          })),
        },
      },
    });
    console.log(`+ ${created.nameEn} (${created.slug}) — from MK ${created.basePrice}`);
  }

  for (const [key, value] of Object.entries(CATALOG_SETTINGS)) {
    await db.setting.create({ data: { key, value } });
  }
  console.log(`+ ${Object.keys(CATALOG_SETTINGS).length} settings`);

  console.log("\nSeed complete. Edit prices & settings in /admin.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
