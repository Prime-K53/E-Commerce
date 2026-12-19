import { db } from "@/lib/db";
import { hashPassword } from "./password";
import { randomToken } from "./password";
import {
  individualRegisterSchema,
  businessRegisterSchema,
  type IndividualRegisterInput,
  type BusinessRegisterInput,
} from "./schemas";

export type RegisterResult =
  | { ok: true; userId: string; customerId: string; requiresApproval: boolean }
  | { ok: false; error: string; field?: string };

async function nextCustomerNo(): Promise<string> {
  const last = await db.customer.findFirst({ orderBy: { customerNo: "desc" } });
  const seq = last ? Number(last.customerNo.split("-")[1] ?? 0) + 1 : 1;
  return `PPC-${String(seq).padStart(5, "0")}`;
}

export async function registerIndividual(raw: unknown): Promise<RegisterResult> {
  const parsed = individualRegisterSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid details", field: parsed.error.issues[0]?.path[0] as string };
  }
  const input: IndividualRegisterInput = parsed.data;
  const retail = await db.customerCategory.findUnique({ where: { key: "retail" } });
  if (!retail) return { ok: false, error: "Registration is unavailable." };

  const existing = await db.customerUser.findUnique({ where: { email: input.email } });
  if (existing) return { ok: false, error: "That email is already registered.", field: "email" };

  try {
    return await db.$transaction(async (tx) => {
      const customerNo = await nextCustomerNo();
      const customer = await tx.customer.create({
        data: {
          customerNo,
          type: "individual",
          categoryId: retail.id,
          email: input.email,
          phone: input.phone ?? null,
          firstName: input.firstName,
          lastName: input.lastName,
          status: "ACTIVE",
          consentWhatsApp: input.consentWhatsApp,
        },
      });
      const ownerRole = await tx.role.findUnique({ where: { name: "ACCOUNT_OWNER" } });
      const user = await tx.customerUser.create({
        data: {
          customerId: customer.id,
          email: input.email,
          name: `${input.firstName} ${input.lastName}`.trim(),
          passwordHash: hashPassword(input.password),
          roleId: ownerRole?.id ?? "",
          verifiedAt: new Date(),
          consentWhatsApp: input.consentWhatsApp,
        },
      });
      return { ok: true as const, userId: user.id, customerId: customer.id, requiresApproval: false };
    });
  } catch {
    return { ok: false, error: "Could not create your account. Please try again." };
  }
}

export async function registerBusiness(raw: unknown): Promise<RegisterResult> {
  const parsed = businessRegisterSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid details", field: parsed.error.issues[0]?.path[0] as string };
  }
  const input: BusinessRegisterInput = parsed.data;
  const category = await db.customerCategory.findFirst({ where: { key: businessCategoryKey(input.businessCategory) } });
  if (!category) return { ok: false, error: "Business category is not supported." };

  const existing = await db.customerUser.findUnique({ where: { email: input.email } });
  if (existing) return { ok: false, error: "That email is already registered.", field: "email" };

  try {
    return await db.$transaction(async (tx) => {
      const customerNo = await nextCustomerNo();
      const customer = await tx.customer.create({
        data: {
          customerNo,
          type: "business",
          categoryId: category.id,
          email: input.email,
          registeredName: input.registeredName,
          businessCategory: input.businessCategory,
          contactPerson: input.contactPerson,
          telephone: input.telephone,
          physicalAddress: input.physicalAddress,
          billingAddress: input.billingAddress ?? null,
          taxNumber: input.taxNumber ?? null,
          registrationNumber: input.registrationNumber ?? null,
          branchInfo: input.branchInfo ?? null,
          status: "PENDING_VERIFICATION",
          consentWhatsApp: input.consentWhatsApp,
        },
      });
      const ownerRole = await tx.role.findUnique({ where: { name: "ACCOUNT_OWNER" } });
      const user = await tx.customerUser.create({
        data: {
          customerId: customer.id,
          email: input.email,
          name: input.contactPerson,
          passwordHash: hashPassword(input.password),
          roleId: ownerRole?.id ?? "",
          consentWhatsApp: input.consentWhatsApp,
        },
      });
      return { ok: true as const, userId: user.id, customerId: customer.id, requiresApproval: true };
    });
  } catch {
    return { ok: false, error: "Could not create your account. Please try again." };
  }
}

function businessCategoryKey(value: string): string {
  switch (value) {
    case "school": return "school";
    case "company": return "company";
    case "bookshop": return "wholesale";
    case "government": return "government";
    case "ngo": return "government";
    case "reseller": return "reseller";
    case "distributor": return "reseller";
    default: return "company";
  }
}
