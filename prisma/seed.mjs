// Prime Printing — seed data. WARNING: resets catalog, orders and settings.
// Run AFTER `npx prisma db push`:   node prisma/seed.mjs
// All prices are PLACEHOLDER Malawi Kwacha — edit them in the admin panel.

import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import pkg from "@prisma/client";

const { PrismaClient } = pkg;
const db = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? "file:./dev.db" }),
});

// values: [labelEn, labelNy, priceDelta added to product basePrice]
const g = (key, nameEn, nameNy, values) => ({
  key,
  nameEn,
  nameNy,
  values: {
    create: values.map((v, i) => ({
      labelEn: v[0],
      labelNy: v[1],
      priceDelta: v[2],
      isDefault: i === 0,
      sortOrder: i,
    })),
  },
});

const products = [
  {
    slug: "business-cards",
    nameEn: "Business Cards",
    nameNy: "Makalata a Bizinesi",
    descEn: "Full-colour business cards with optional matt or gloss lamination.",
    descNy: "Makalata a bizinesi a mitundu yonse, matt kapena gloss.",
    basePrice: 12000, canvasWidthMm: 90, canvasHeightMm: 50, sortOrder: 1,
    groups: [
      g("quantity", "Quantity", "Chiwerengero", [["100","100",0],["250","250",8000],["500","500",14000],["1000","1000",24000]]),
      g("paper", "Paper", "Pepala", [["300gsm art","300gsm",0],["350gsm art","350gsm",2000],["400gsm art","400gsm",4500]]),
      g("finish", "Finish", "Umaliza", [["None","Palibe",0],["Matt lamination","Matt",2000],["Gloss lamination","Gloss",2000]]),
    ],
  },
  {
    slug: "flyers",
    nameEn: "Flyers",
    nameNy: "Mapepala Ofalitsa",
    descEn: "Promotional flyers, single or double-sided.",
    descNy: "Mapepala ofalitsa, mbali imodzi kapena ziwiri.",
    basePrice: 8000, canvasWidthMm: 148, canvasHeightMm: 210, sortOrder: 2,
    groups: [
      g("size", "Size", "Kukula", [["A6","A6",0],["A5","A5",1500],["A4","A4",4000]]),
      g("quantity", "Quantity", "Chiwerengero", [["50","50",0],["100","100",2500],["250","250",7000],["500","500",12000],["1000","1000",20000]]),
      g("sides", "Sides", "Mbali", [["Single-sided","Mbali imodzi",0],["Double-sided","Mbali ziwiri",1500]]),
      g("paper", "Paper", "Pepala", [["130gsm","130gsm",0],["170gsm","170gsm",1000],["200gsm","200gsm",2500]]),
    ],
  },
  {
    slug: "brochures",
    nameEn: "Brochures",
    nameNy: "Maburoshua",
    descEn: "Folded brochures and booklets for menus, programmes and profiles.",
    descNy: "Maburoshua a menyu, mapulogalamu ndi za kampani.",
    basePrice: 15000, canvasWidthMm: 210, canvasHeightMm: 297, sortOrder: 3,
    groups: [
      g("type", "Type", "Mtundu", [["A4 bi-fold","A4 yokhotakhota",0],["A4 tri-fold","A4 yokhotakhota kawiri",1500],["A4 booklet 8pp","Bukhulu la A4",6000]]),
      g("quantity", "Quantity", "Chiwerengero", [["50","50",0],["100","100",5000],["250","250",13000],["500","500",24000]]),
      g("sides", "Sides", "Mbali", [["Single-sided","Mbali imodzi",0],["Double-sided","Mbali ziwiri",2000]]),
      g("paper", "Paper", "Pepala", [["130gsm","130gsm",0],["170gsm","170gsm",1500],["200gsm","200gsm",3000]]),
    ],
  },
  {
    slug: "letterheads",
    nameEn: "Letterheads",
    nameNy: "Mapepala a Leta",
    descEn: "Professional A4 letterheads on quality bond paper.",
    descNy: "Mapepala a leta a A4 pa pepala labwino.",
    basePrice: 15000, canvasWidthMm: 210, canvasHeightMm: 297, sortOrder: 4,
    groups: [
      g("quantity", "Quantity", "Chiwerengero", [["100","100",0],["250","250",6000],["500","500",11000],["1000","1000",20000]]),
      g("paper", "Paper", "Pepala", [["80gsm bond","80gsm",0],["100gsm bond","100gsm",2000]]),
    ],
  },
  {
    slug: "posters",
    nameEn: "Posters",
    nameNy: "Mapositala",
    descEn: "Eye-catching posters from A3 up to A0 for events and promotions.",
    descNy: "Mapositala okongola kuchokera A3 mpaka A0.",
    basePrice: 6000, canvasWidthMm: 420, canvasHeightMm: 594, sortOrder: 5,
    groups: [
      g("size", "Size", "Kukula", [["A3","A3",0],["A2","A2",2500],["A1","A1",6000],["A0","A0",12000]]),
      g("quantity", "Quantity", "Chiwerengero", [["1","1",0],["5","5",4500],["10","10",8000],["25","25",18000]]),
      g("paper", "Paper", "Pepala", [["150gsm glossy","150gsm glossy",0],["200gsm","200gsm",1000],["Matte","Matte",1500]]),
    ],
  },
  {
    slug: "event-cards",
    nameEn: "Wedding & Event Cards",
    nameNy: "Makalata a Ukwati ndi Zochitika",
    descEn: "Invitation cards with optional lamination or gold foil.",
    descNy: "Makalata a ukwati, mukhoza kusankha umaliza kapena golide.",
    basePrice: 18000, canvasWidthMm: 105, canvasHeightMm: 148, sortOrder: 6,
    groups: [
      g("size", "Size", "Kukula", [["A6","A6",0],["5×7 inch","5×7 inchi",500],["DL","DL",800]]),
      g("quantity", "Quantity", "Chiwerengero", [["50","50",0],["100","100",5000],["200","200",11000],["500","500",26000]]),
      g("paper", "Paper", "Pepala", [["250gsm matt","250gsm matt",0],["300gsm","300gsm",2000],["Textured","Yakwechuka",3000]]),
      g("finish", "Finish", "Umaliza", [["None","Palibe",0],["Matt lamination","Matt",1000],["Gloss lamination","Gloss",1000],["Gold foil","Golide",2500]]),
    ],
  },
];

// Placeholder values — replace in Admin → Settings before launch!
const settings = {
  "shop.name": "Prime Printing",
  "shop.tagline.en": "Quality printing made in Dedza, Malawi",
  "shop.tagline.ny": "Ntchito zaprinta zabwino za ku Dedza, Malawi",
  "shop.address": "Dedza Boma, Dedza, Malawi",
  "shop.phone": "+265 999 000 000",
  "shop.whatsapp": "265999000000",
  "shop.email": "info@primeprinting.mw",
"delivery.terms.en": "Free delivery within Dedza town. Outside Dedza town, please pick up your order at our shop.",
  "delivery.terms.ny": "Kuperekera kwaulere mu msumba wa Dedza. Kunja kwa Dedza, chonde mudzitenge oda yanu pa shapu yathu.",
  "delivery.fee": "0",
  "delivery.freeAbove": "0",
  "payment.airtel": "0999 000 000 — Prime Printing",
  "payment.mpamba": "0881 000 000 — Prime Printing",
  "payment.bank": "National Bank of Malawi, Dedza Branch — Account: 0123456789000",
  "notify.adminWhatsapp": "265999000000",
  "notify.adminEmail": "",
};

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

  for (const p of products) {
    const { groups, ...data } = p;
    const created = await db.product.create({
      data: { ...data, isActive: true, optionGroups: { create: groups } },
    });
    console.log(`+ ${created.nameEn} (${created.slug}) — from MK ${created.basePrice}`);
  }

  for (const [key, value] of Object.entries(settings)) {
    await db.setting.create({ data: { key, value } });
  }
  console.log(`+ ${Object.keys(settings).length} settings`);
  console.log("\nSeed complete. Edit prices & settings in /admin.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
