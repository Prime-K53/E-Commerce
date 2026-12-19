"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import {
  createAdminSession,
  destroyAdminSession,
  isAdmin,
  isAdminConfigured,
  verifyAdminPassword,
} from "@/lib/admin-auth";
import { currentClientIp } from "@/lib/client-ip";
import { rateLimit, resetRateLimit } from "@/lib/rate-limit";
import { isOrderStatus, planStatusUpdate, type OrderStatus } from "@/lib/orders";
import { productInputSchema, type ProductInput } from "@/lib/validation";
import { notifyStatusChanged } from "@/lib/notifications";
import { logAdminAction } from "@/lib/audit";

export type ActionState = { ok: boolean; error?: string; id?: string };

export async function loginAction(
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!isAdminConfigured()) {
    return { ok: false, error: "Admin login is not configured. Set ADMIN_PASSWORD and SESSION_SECRET." };
  }

  const ip = await currentClientIp();
  const limit = rateLimit(`login:${ip}`, 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    return { ok: false, error: "Too many sign-in attempts. Please try again later." };
  }

  const password = String(formData.get("password") ?? "");
  if (!verifyAdminPassword(password)) {
    await logAdminAction("admin.login", "failure");
    return { ok: false, error: "Incorrect password." };
  }

  resetRateLimit(`login:${ip}`);
  await logAdminAction("admin.login", "success");
  await createAdminSession();
  return { ok: true };
}

export async function logoutAction(): Promise<void> {
  await logAdminAction("admin.logout");
  await destroyAdminSession();
  redirect("/login");
}

function productData(input: ProductInput) {
  return {
    slug: input.slug,
    nameEn: input.nameEn,
    nameNy: input.nameNy,
    descEn: input.descEn ?? null,
    descNy: input.descNy ?? null,
    image: input.image ?? null,
    isActive: input.isActive,
    sortOrder: input.sortOrder,
    basePrice: input.basePrice,
    canvasWidthMm: input.canvasWidthMm ?? null,
    canvasHeightMm: input.canvasHeightMm ?? null,
  };
}

function groupsData(groups: ProductInput["groups"]) {
  return groups.map((group) => ({
    key: group.key,
    nameEn: group.nameEn,
    nameNy: group.nameNy,
    required: group.required,
    sortOrder: group.sortOrder,
    values: group.values.map((value) => ({
      id: value.id,
      labelEn: value.labelEn,
      labelNy: value.labelNy,
      priceDelta: value.priceDelta,
      isDefault: value.isDefault,
      sortOrder: value.sortOrder,
    })),
  }));
}

export async function saveProductAction(input: ProductInput): Promise<ActionState> {
  if (!(await isAdmin())) return { ok: false, error: "Unauthorized" };

  const parsed = productInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid product details" };
  }
  const data = parsed.data;

  try {
    const newId = await db.$transaction(async (tx) => {
      if (data.id) {
        const existing = await tx.product.findUnique({ where: { id: data.id } });
        if (!existing) throw new Error("NOT_FOUND");
        if (existing.slug !== data.slug) {
          const taken = await tx.product.findUnique({ where: { slug: data.slug } });
          if (taken) throw new Error("SLUG_TAKEN");
        }

        await tx.product.update({ where: { id: data.id }, data: productData(data) });
        // Recreate option groups so removed values/groups disappear cleanly.
        // Order items store their own price/option snapshots, so this is safe.
        await tx.optionGroup.deleteMany({ where: { productId: data.id } });
        for (const group of groupsData(data.groups)) {
          await tx.optionGroup.create({
            data: {
              productId: data.id,
              key: group.key,
              nameEn: group.nameEn,
              nameNy: group.nameNy,
              required: group.required,
              sortOrder: group.sortOrder,
values: {
                create: group.values,
              },
            },
          });
        }
        return data.id;
      }

      const taken = await tx.product.findUnique({ where: { slug: data.slug } });
      if (taken) throw new Error("SLUG_TAKEN");

      const created = await tx.product.create({
        data: {
          ...productData(data),
          optionGroups: {
            create: groupsData(data.groups).map((group) => ({
              ...group,
              values: { create: group.values },
            })),
          },
        },
      });
      return created.id;
    });

    revalidatePath("/admin/products");
    revalidatePath("/");
    await logAdminAction("product.save", data.id ? `updated ${data.slug}` : `created ${data.slug}`, "Product", newId);
    return { ok: true, id: newId };
  } catch (error) {
    const message = (error as Error).message;
    if (message === "SLUG_TAKEN") return { ok: false, error: "That slug is already in use." };
    if (message === "NOT_FOUND") return { ok: false, error: "Product not found." };
    return { ok: false, error: "Could not save the product. Please try again." };
  }
}

export async function toggleProductAction(productId: string, isActive: boolean): Promise<ActionState> {
  if (!(await isAdmin())) return { ok: false, error: "Unauthorized" };
  await db.product.update({ where: { id: productId }, data: { isActive } });
  revalidatePath("/admin/products");
  revalidatePath("/");
  await logAdminAction("product.toggle", `${isActive ? "shown" : "hidden"}`, "Product", productId);
  return { ok: true };
}

export async function updateOrderStatusAction(
  orderId: string,
  status: string,
  note?: string,
  paymentRef?: string
): Promise<ActionState> {
  if (!(await isAdmin())) return { ok: false, error: "Unauthorized" };
  if (!isOrderStatus(status)) return { ok: false, error: "Invalid status." };

  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order) return { ok: false, error: "Order not found." };

  const cleanNote = note?.trim();
  const cleanRef = paymentRef?.trim() || null;

  const plan = planStatusUpdate(
    order.status as OrderStatus,
    status as OrderStatus,
    cleanNote,
    cleanRef
  );
  if (!plan.ok) return { ok: false, error: plan.error };

  if (order.status === status) {
    if (plan.paymentRef || plan.paymentConfirmedAt) {
      await db.$transaction([
        db.order.update({
          where: { id: orderId },
          data: {
            ...(plan.paymentRef ? { paymentRef: plan.paymentRef } : {}),
            ...(plan.paymentConfirmedAt ? { paymentConfirmedAt: plan.paymentConfirmedAt } : {}),
          },
        }),
        db.orderEvent.create({
          data: { orderId, status, note: "Payment reference updated" },
        }),
      ]);
      revalidatePath("/admin/orders");
      revalidatePath(`/admin/orders/${orderId}`);
      await logAdminAction("order.paymentRef", cleanRef ?? "updated", "Order", orderId);
      return { ok: true };
    }
    return { ok: true };
  }

  const data: { status: string; paymentConfirmedAt?: Date; paymentRef?: string } = {
    status: plan.status,
  };
  if (plan.paymentConfirmedAt) data.paymentConfirmedAt = plan.paymentConfirmedAt;
  if (plan.paymentRef) data.paymentRef = plan.paymentRef;

  await db.$transaction([
    db.order.update({ where: { id: orderId }, data }),
    db.orderEvent.create({
      data: { orderId, status, note: cleanNote || `Status updated to ${status}` },
    }),
  ]);

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);

  const updated = await db.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (updated) void notifyStatusChanged(updated).catch(() => {});
  await logAdminAction(`order.status.${status}`, cleanNote ?? "", "Order", orderId);

  return { ok: true };
}

export async function setOrderHoldAction(
  orderId: string,
  onHold: boolean,
  note?: string
): Promise<ActionState> {
  if (!(await isAdmin())) return { ok: false, error: "Unauthorized" };

  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order) return { ok: false, error: "Order not found." };

  const cleanNote = note?.trim();

  await db.$transaction([
    db.order.update({
      where: { id: orderId },
      data: {
        onHold,
        onHoldReason: onHold ? cleanNote || "On hold" : null,
      },
    }),
    db.orderEvent.create({
      data: {
        orderId,
        status: order.status,
        note: onHold ? `On hold: ${cleanNote || "On hold"}` : "Hold resumed",
      },
    }),
  ]);

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  await logAdminAction("order.hold", onHold ? "placed" : "resumed", "Order", orderId);
  return { ok: true };
}

export async function setOrderHoldFormAction(
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const orderId = String(formData.get("orderId") ?? "");
  const onHold = formData.get("onHold") === "on";
  const note = String(formData.get("note") ?? "");
  return setOrderHoldAction(orderId, onHold, note);
}

export async function toggleProductFormAction(
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const productId = String(formData.get("productId") ?? "");
  const isActive = formData.get("isActive") !== "false";
  return toggleProductAction(productId, isActive);
}

export async function updateOrderStatusFormAction(
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const orderId = String(formData.get("orderId") ?? "");
  const status = String(formData.get("status") ?? "");
  const note = String(formData.get("note") ?? "");
  const paymentRef = String(formData.get("paymentRef") ?? "");
  return updateOrderStatusAction(orderId, status, note, paymentRef);
}

export async function saveSettingsFormAction(
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  return saveSettingsAction(formData);
}

export async function saveSettingsAction(formData: FormData): Promise<ActionState> {
  if (!(await isAdmin())) return { ok: false, error: "Unauthorized" };

  const settings: { key: string; value: string }[] = [];
  for (const [key, value] of formData.entries()) {
    if (typeof value !== "string") continue;
    if (key.startsWith("$")) continue; // Next.js server-action metadata
    if (!key || key === "undefined") continue;
    if (!/^[A-Za-z0-9._-]{1,100}$/.test(key)) continue;
    if (value.length > 5000) return { ok: false, error: "A setting value is too long." };
    settings.push({ key, value });
  }

  if (settings.length === 0) return { ok: false, error: "No settings were submitted." };

  try {
    await db.$transaction(
      settings.map((setting) =>
        db.setting.upsert({
          where: { key: setting.key },
          create: setting,
          update: { value: setting.value },
        })
      )
    );
    revalidatePath("/");
    revalidatePath("/admin/settings");
    await logAdminAction("settings.save", `${settings.length} keys`, "Setting");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not save settings." };
  }
}