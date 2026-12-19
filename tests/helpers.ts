import { db } from "@/lib/db";

export async function ensureTestCatalog() {
  const existing = await db.product.findUnique({ where: { slug: "test-cards" } });
  if (!existing) {
    await db.product.create({
      data: {
        slug: "test-cards",
        nameEn: "Test Cards",
        nameNy: "Makalata ya Test",
        basePrice: 10000,
        canvasWidthMm: 90,
        canvasHeightMm: 50,
        isActive: true,
        optionGroups: {
          create: [
            {
              key: "quantity",
              nameEn: "Quantity",
              nameNy: "Chiwerengero",
              required: true,
              values: {
                create: [
                  { labelEn: "100", labelNy: "100", priceDelta: 0, isDefault: true },
                  { labelEn: "250", labelNy: "250", priceDelta: 5000 },
                ],
              },
            },
          ],
        },
      },
    });
  }

  await db.setting.upsert({
    where: { key: "delivery.fee" },
    create: { key: "delivery.fee", value: "0" },
    update: { value: "0" },
  });
  await db.setting.upsert({
    where: { key: "delivery.freeAbove" },
    create: { key: "delivery.freeAbove", value: "0" },
    update: { value: "0" },
  });
}

export async function testProduct() {
  return db.product.findUniqueOrThrow({
    where: { slug: "test-cards" },
    include: { optionGroups: { include: { values: true } } },
  });
}

export function orderPayload(
  product: Awaited<ReturnType<typeof testProduct>>,
  quantityValueId: string,
  overrides: Record<string, unknown> = {}
) {
  const group = product.optionGroups[0];
  return {
    name: "Test Customer",
    phone: "0999123456",
    email: "test@example.com",
    language: "en",
    fulfilment: "pickup",
    paymentMethod: "cash",
    items: [
      {
        slug: product.slug,
        options: { [group.id]: quantityValueId },
        quantity: 1,
      },
    ],
    ...overrides,
  };
}