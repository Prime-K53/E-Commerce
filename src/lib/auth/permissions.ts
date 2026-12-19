import type { CustomerSession } from "./session";

export type AuthUser = NonNullable<CustomerSession["user"]>;

export function hasPermission(user: AuthUser, permission: string): boolean {
  return user.permissions.includes(permission);
}

/** The user belongs to this customer account. */
export function ownsCustomer(user: AuthUser, customerId: string): boolean {
  return user.customerId === customerId;
}

/** Branch-level access: assigned branch, any branch of own account when managing branches, or account-wide. */
export function canAccessBranch(user: AuthUser, branchId: string | null | undefined): boolean {
  if (!branchId) return true;
  if (user.branchId === branchId) return true;
  if (hasPermission(user, "branch.manage")) return true;
  return false;
}

export function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}
