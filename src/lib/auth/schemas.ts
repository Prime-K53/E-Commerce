import { z } from "zod";
import { normalizeMwPhone } from "@/lib/whatsapp";

export const mwPhone = z
  .string()
  .trim()
  .transform((v) => normalizeMwPhone(v))
  .refine((v): v is string => Boolean(v && v.length >= 12), {
    message: "Enter a valid Malawi phone number (e.g. 0999 123 456)",
  });

export const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .email("Enter a valid email address")
  .max(200);

export const passwordField = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(200);

export const businessCategories = [
  "school",
  "company",
  "bookshop",
  "government",
  "ngo",
  "reseller",
  "distributor",
] as const;

export const individualRegisterSchema = z.object({
  firstName: z.string().trim().min(2).max(100),
  lastName: z.string().trim().min(2).max(100),
  email: emailField,
  phone: mwPhone.optional(),
  password: passwordField,
  consentWhatsApp: z.boolean().default(false),
});

export type IndividualRegisterInput = z.infer<typeof individualRegisterSchema>;

export const businessRegisterSchema = z.object({
  registeredName: z.string().trim().min(2).max(200),
  businessCategory: z.enum(businessCategories),
  contactPerson: z.string().trim().min(2).max(200),
  email: emailField,
  telephone: mwPhone,
  physicalAddress: z.string().trim().min(5).max(500),
  billingAddress: z.string().trim().min(5).max(500).optional(),
  taxNumber: z.string().trim().max(100).optional(),
  registrationNumber: z.string().trim().max(100).optional(),
  branchInfo: z.string().trim().max(1000).optional(),
  password: passwordField,
  consentWhatsApp: z.boolean().default(false),
});

export type BusinessRegisterInput = z.infer<typeof businessRegisterSchema>;

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1),
});

export type LoginInput = z.infer<typeof loginSchema>;
