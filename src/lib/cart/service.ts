import { db } from "@/lib/db";

export async function saveCustomerCart(
  customerId: string,
  branchId: string | null,
  items: { productId?: string | null; slug: string; options: Record<string, string>; quantity: number }[]
): Promise<void> {
  await db.$transaction(async (tx) => {
    const cart = await tx.cart.findFirst({ where: { customerId } });
    let cartId: string;
    if (cart) {
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      cartId = cart.id;
    } else {
      const created = await tx.cart.create({ data: { customerId, branchId } });
      cartId = created.id;
    }
    if (items.length > 0) {
      await tx.cartItem.createMany({
        data: items.map((item) => ({
          cartId,
          productId: item.productId ?? null,
          slug: item.slug,
          optionsJson: JSON.stringify(item.options),
          quantity: item.quantity,
        })),
      });
    }
  });
}
