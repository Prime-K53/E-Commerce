import { z } from "zod";
import { normalizeMwPhone } from "./whatsapp";
import { isSafeArtworkPath, isSafeDesignPreview } from "./order-files";

const phoneSchema = z
  .string()
  .trim()
  .transform((value) => normalizeMwPhone(value))
  .refine((value): value is string => Boolean(value && value.startsWith("265") && value.length >= 12), {
    message: "Enter a valid Malawi phone number (e.g. 0999 123 456)",
  });

const optionalEmail = z
  .string()
  .trim()
  .max(200)
  .transform((value) => (value ? value : null))
  .pipe(z.string().email("Enter a valid email address").nullable())
  .optional();

const orderItemSchema = z.object({
  slug: z.string().trim().min(1).max(100),
  // groupId -> valueId, as chosen by the customer
  options: z.record(z.string(), z.string()).default({}),
  // Number of separate jobs (copies live inside the "quantity" option)
  quantity: z.coerce.number().int().min(1).max(20).default(1),
  artworkPath: z
    .string()
    .trim()
    .max(500)
    .nullish()
    .refine((value) => !value || isSafeArtworkPath(value), { message: "Invalid artwork file." }),
  artworkName: z.string().trim().max(255).nullish(),
  designJson: z.string().max(300000).nullish(),
  designPreview: z
    .string()
    .max(2000000)
    .nullish()
    .refine((value) => !value || isSafeDesignPreview(value), {
      message: "Invalid design preview.",
    }),
});

export const createOrderSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    phone: phoneSchema,
    email: optionalEmail,
    language: z.enum(["en", "ny"]).default("en"),
    fulfilment: z.enum(["pickup", "delivery", "courier"]),
    address: z.string().trim().max(300).nullish(),
    courierName: z.string().trim().max(100).nullish(),
    notes: z.string().trim().max(500).nullish(),
    paymentMethod: z.enum(["airtel_money", "mpamba", "bank_transfer", "cash", "cash_on_delivery", "cash_on_collection", "credit", "pay_later"]),
    items: z.array(orderItemSchema).min(1).max(20),
  })
  .refine((value) => value.fulfilment !== "delivery" || (value.address?.length ?? 0) >= 5, {
    message: "Delivery address is required",
    path: ["address"],
  })
  .refine((value) => value.fulfilment !== "courier" || Boolean(value.courierName?.trim()), {
    message: "Courier name is required for courier fulfilment",
    path: ["courierName"],
  });

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

const valueSchema = z.object({
  id: z.string().min(1).optional(),
  labelEn: z.string().trim().min(1).max(100),
  labelNy: z.string().trim().min(1).max(100),
  priceDelta: z.coerce.number().int().min(-1000000).max(1000000).default(0),
  isDefault: z.coerce.boolean().default(false),
  sortOrder: z.coerce.number().int().default(0),
});

const groupSchema = z.object({
  id: z.string().min(1).optional(),
  key: z.string().trim().min(1).max(50),
  nameEn: z.string().trim().min(1).max(100),
  nameNy: z.string().trim().min(1).max(100),
  required: z.coerce.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
  values: z.array(valueSchema).min(1).max(50),
});

export const productInputSchema = z
  .object({
    id: z.string().min(1).optional(),
    slug: z.string().trim().min(1).max(100).regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens"),
    nameEn: z.string().trim().min(1).max(120),
    nameNy: z.string().trim().min(1).max(120),
    descEn: z.string().trim().max(2000).optional(),
    descNy: z.string().trim().max(2000).optional(),
    image: z.string().trim().max(500).optional(),
    isActive: z.coerce.boolean().default(true),
    sortOrder: z.coerce.number().int().min(-1000).max(1000).default(0),
    basePrice: z.coerce.number().int().min(0).max(100000000),
    canvasWidthMm: z.coerce.number().positive().max(2000).nullish(),
    canvasHeightMm: z.coerce.number().positive().max(2000).nullish(),
    groups: z.array(groupSchema).min(1).max(20),
  })
  .refine((value) => new Set(value.groups.map((g) => g.key)).size === value.groups.length, {
    message: "Option group keys must be unique",
    path: ["groups"],
  });

export type ProductInput = z.infer<typeof productInputSchema>;

export const PAYMENT_METHODS = [
  "airtel_money",
  "mpamba",
  "bank_transfer",
  "cash",
  "cash_on_delivery",
  "cash_on_collection",
  "credit",
  "pay_later",
] as const;
export const FULFILMENT = ["pickup", "delivery", "courier"] as const;