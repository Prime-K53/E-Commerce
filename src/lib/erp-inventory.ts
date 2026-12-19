// Read-only ERP inventory test harness.
// This module is intentionally server-only: credentials are never sent to the
// browser and the storefront catalog/orders are not modified.

export type NormalizedVariant = {
  id: string;
  name: string;
  sku: string | null;
  attributes: Record<string, unknown> | null;
  sellingPrice: number;
  stock: number;
  active: boolean;
};

export type NormalizedItem = {
  id: string;
  name: string;
  sku: string | null;
  unit: string;
  type: string;
  category: string;
  status: string;
  description: string | null;
  price: number;
  parentQuantity: number;
  variants: NormalizedVariant[];
  hasVariants: boolean;
  activeVariantStock: number;
  warnings: string[];
};

export type InventorySummary = {
  byType: Record<string, number>;
  itemsWithVariants: number;
  outOfStockItems: number;
  itemsWithNoAvailableVariant: number;
  missingItemSku: number;
  missingVariantSku: number;
  inactiveVariants: number;
};

export type NormalizedCatalog = {
  itemCount: number;
  variantCount: number;
  items: NormalizedItem[];
  summary: InventorySummary;
  warnings: string[];
};

export type InventoryTestResult =
  | ({
      ok: true;
      fetchedAt: string;
      endpoint: string;
    } & NormalizedCatalog)
  | {
      ok: false;
      code: "CONFIG" | "AUTH" | "HTTP" | "PARSE" | "NETWORK" | "TWO_FACTOR";
      error: string;
    };

type FetchOptions = {
  apiUrl: string;
  email?: string;
  password?: string;
  accessToken?: string;
  refreshToken?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
};

function trimBase(value: string): string {
  return value.trim().replace(/\/+$/, "");
}

function normalizeBase(value: string): string {
  return trimBase(value).replace(/\/api\/portal$/, "").replace(/\/api$/, "");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asOptionalString(value: unknown): string | null {
  if (typeof value === "string") return value.trim() !== "" ? value : null;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return null;
}

function asNumber(value: unknown, fallback = 0): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value))) {
    return Number(value);
  }
  return fallback;
}

function asBoolean(value: unknown, fallback = true): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") return value.toLowerCase() === "true";
  if (typeof value === "number") return value !== 0;
  return fallback;
}

function normalizeVariant(productId: string, raw: unknown, index: number): NormalizedVariant | null {
  if (!isRecord(raw)) return null;
  const id = asOptionalString(raw.id) ?? `${productId}::${index}`;
  return {
    id,
    name: asOptionalString(raw.name) ?? `Variant ${index + 1}`,
    sku: asOptionalString(raw.sku),
    attributes: isRecord(raw.attributes) ? raw.attributes : null,
    sellingPrice: asNumber(raw.sellingPrice ?? raw.selling_price ?? raw.price, 0),
    stock: asNumber(raw.stock, 0),
    active: asBoolean(raw.active, true),
  };
}

function normalizeItem(raw: unknown, index: number): NormalizedItem | null {
  if (!isRecord(raw)) return null;

  const id = asOptionalString(raw.id) ?? `item-${index + 1}`;
  const name = asOptionalString(raw.name) ?? "Untitled item";
  const rawVariants = Array.isArray(raw.variants) ? raw.variants : [];
  const variants = rawVariants
    .map((variant, variantIndex) => normalizeVariant(id, variant, variantIndex))
    .filter((variant): variant is NormalizedVariant => variant !== null);
  const warnings: string[] = [];

  if (!asOptionalString(raw.sku)) warnings.push("Missing item SKU.");
  if (rawVariants.length === 0) warnings.push("No variants; parent quantity is used as stock.");
  if (rawVariants.length > 0 && variants.length === 0) {
    warnings.push("Variants were present but could not be parsed.");
  }

  const inactiveCount = variants.filter((variant) => !variant.active).length;
  if (inactiveCount > 0) {
    warnings.push(`${inactiveCount} inactive variant(s) excluded from availability.`);
  }

  const activeVariants = variants.filter((variant) => variant.active);
  const activeVariantStock = activeVariants.reduce((sum, variant) => sum + variant.stock, 0);
  const hasVariants = variants.length > 0;

  if (hasVariants && activeVariants.length > 0 && activeVariants.every((variant) => variant.stock <= 0)) {
    warnings.push("All active variants are out of stock.");
  }
  if (!hasVariants && asNumber(raw.quantity, 0) <= 0) {
    warnings.push("Parent quantity is zero or missing.");
  }
  if (activeVariants.some((variant) => variant.stock < 0)) {
    warnings.push("Negative variant stock found.");
  }
  if (
    asNumber(raw.price, 0) <= 0 &&
    activeVariants.every((variant) => variant.sellingPrice <= 0)
  ) {
    warnings.push("No price found on the item or its variants.");
  }

  return {
    id,
    name,
    sku: asOptionalString(raw.sku),
    unit: asOptionalString(raw.unit) ?? "units",
    type: asOptionalString(raw.type) ?? "Unspecified",
    category: asOptionalString(raw.category) ?? asOptionalString(raw.type) ?? "Unspecified",
    status: asOptionalString(raw.status) ?? "Active",
    description: asOptionalString(raw.description),
    price: asNumber(raw.price, 0),
    parentQuantity: asNumber(raw.quantity, 0),
    variants,
    hasVariants,
    activeVariantStock,
    warnings,
  };
}

export type NormalizedCatalogResult =
  | ({ ok: true } & NormalizedCatalog)
  | { ok: false; code: "PARSE"; error: string };

export function normalizeErpCatalog(raw: unknown): NormalizedCatalogResult {
  if (!Array.isArray(raw)) {
    return { ok: false, code: "PARSE", error: "Unexpected ERP catalog response: expected an array of items." };
  }

  const items: NormalizedItem[] = [];
  const warnings: string[] = [];

  raw.forEach((entry, index) => {
    const item = normalizeItem(entry, index);
    if (!item) {
      warnings.push(`Skipped entry ${index + 1}: not an object.`);
      return;
    }
    items.push(item);
    warnings.push(...item.warnings.map((warning) => `${item.name}: ${warning}`));
  });

  const skuCounts = new Map<string, number>();
  for (const item of items) {
    if (!item.sku) continue;
    skuCounts.set(item.sku, (skuCounts.get(item.sku) ?? 0) + 1);
  }
  for (const [sku, count] of skuCounts) {
    if (count > 1) warnings.push(`Duplicate ERP SKU ${sku} (${count} items).`);
  }

  const byType: Record<string, number> = {};
  for (const item of items) byType[item.type] = (byType[item.type] ?? 0) + 1;

  const variantCount = items.reduce((sum, item) => sum + item.variants.length, 0);
  const inactiveVariants = items.reduce(
    (sum, item) => sum + item.variants.filter((variant) => !variant.active).length,
    0
  );
  const outOfStockItems = items.filter(isOutOfStock).length;
  const itemsWithVariants = items.filter((item) => item.hasVariants).length;

  return {
    ok: true,
    itemCount: items.length,
    variantCount,
    items,
    summary: {
      byType,
      itemsWithVariants,
      outOfStockItems,
      itemsWithNoAvailableVariant: items.filter(
        (item) => item.hasVariants && isOutOfStock(item)
      ).length,
      missingItemSku: items.filter((item) => !item.sku).length,
      missingVariantSku: items.reduce(
        (sum, item) => sum + item.variants.filter((variant) => !variant.sku).length,
        0
      ),
      inactiveVariants,
    },
    warnings,
  };
}

function isOutOfStock(item: NormalizedItem): boolean {
  if (!item.hasVariants) return item.parentQuantity <= 0;
  const activeVariants = item.variants.filter((variant) => variant.active);
  return activeVariants.length === 0 || activeVariants.every((variant) => variant.stock <= 0);
}

function timeoutSignal(timeoutMs: number): { signal: AbortSignal; cancel: () => void } {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return { signal: controller.signal, cancel: () => clearTimeout(timer) };
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as Record<string, unknown>;
    return (
      asOptionalString(body.message) ??
      asOptionalString(body.error) ??
      `HTTP ${response.status}`
    ).slice(0, 300);
  } catch {
    return `HTTP ${response.status}`;
  }
}

async function login(
  base: string,
  email: string,
  password: string,
  timeoutMs: number,
  fetchImpl: typeof fetch
): Promise<
  | { ok: true; accessToken: string; refreshToken: string }
  | { ok: false; result: InventoryTestResult }
> {
  const { signal, cancel } = timeoutSignal(timeoutMs);
  try {
    const response = await fetchImpl(`${base}/api/portal/auth/login-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ email, password }),
      signal,
    });

    if (!response.ok) {
      const message = await readErrorMessage(response);
      return {
        ok: false,
        result: {
          ok: false,
          code: response.status === 401 || response.status === 400 ? "AUTH" : "HTTP",
          error: `ERP portal login failed (${response.status}): ${message}`,
        },
      };
    }

    const payload = (await response.json()) as Record<string, unknown>;
    if (payload.requires_two_factor === true) {
      return {
        ok: false,
        result: {
          ok: false,
          code: "TWO_FACTOR",
          error:
            "The ERP test portal account uses two-factor authentication. Use a 2FA-disabled test account or provide an access token.",
        },
      };
    }

    const accessToken = asOptionalString(payload.access_token);
    const refreshToken = asOptionalString(payload.refresh_token) ?? "";
    if (!accessToken) {
      return {
        ok: false,
        result: {
          ok: false,
          code: "PARSE",
          error: "ERP login response did not include an access token.",
        },
      };
    }
    return { ok: true, accessToken, refreshToken };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return {
        ok: false,
        result: {
          ok: false,
          code: "NETWORK",
          error: `ERP login timed out after ${timeoutMs} ms.`,
        },
      };
    }
    return {
      ok: false,
      result: {
        ok: false,
        code: "NETWORK",
        error: "Could not reach the ERP login endpoint. Check ERP_API_URL and that the ERP backend is running.",
      },
    };
  } finally {
    cancel();
  }
}

async function refreshTokenValue(
  base: string,
  refreshToken: string,
  timeoutMs: number,
  fetchImpl: typeof fetch
): Promise<
  | { ok: true; accessToken: string; refreshToken: string }
  | { ok: false; result: InventoryTestResult }
> {
  const { signal, cancel } = timeoutSignal(timeoutMs);
  try {
    const response = await fetchImpl(`${base}/api/portal/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
      signal,
    });

    if (!response.ok) {
      const message = await readErrorMessage(response);
      return {
        ok: false,
        result: {
          ok: false,
          code: "AUTH",
          error: `ERP session refresh failed (${response.status}): ${message}`,
        },
      };
    }

    const payload = (await response.json()) as Record<string, unknown>;
    const accessToken = asOptionalString(payload.access_token);
    const nextRefreshToken = asOptionalString(payload.refresh_token) ?? refreshToken;
    if (!accessToken) {
      return {
        ok: false,
        result: {
          ok: false,
          code: "PARSE",
          error: "ERP refresh response did not include an access token.",
        },
      };
    }
    return { ok: true, accessToken, refreshToken: nextRefreshToken };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return {
        ok: false,
        result: {
          ok: false,
          code: "NETWORK",
          error: `ERP refresh timed out after ${timeoutMs} ms.`,
        },
      };
    }
    return {
      ok: false,
      result: {
        ok: false,
        code: "NETWORK",
        error: "Could not reach the ERP refresh endpoint.",
      },
    };
  } finally {
    cancel();
  }
}

async function fetchCatalog(
  base: string,
  accessToken: string,
  refreshToken: string,
  timeoutMs: number,
  fetchImpl: typeof fetch
): Promise<{ ok: true; catalog: unknown } | { ok: false; result: InventoryTestResult }> {
  const request = async (token: string) => {
    const { signal, cancel } = timeoutSignal(timeoutMs);
    try {
      const response = await fetchImpl(`${base}/api/portal/catalog`, {
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
        signal,
      });
      if (!response.ok) {
        return {
          ok: false as const,
          status: response.status,
          message: await readErrorMessage(response),
        };
      }
      let body: unknown;
      try {
        body = await response.json();
      } catch {
        return {
          ok: false as const,
          status: response.status,
          message: "response was not valid JSON",
        };
      }
      return { ok: true as const, status: response.status, body };
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        return {
          ok: false as const,
          status: 0,
          message: `request timed out after ${timeoutMs} ms`,
        };
      }
      return { ok: false as const, status: 0, message: "network error" };
    } finally {
      cancel();
    }
  };

  let first = await request(accessToken);
  if (first.ok) return { ok: true, catalog: first.body };

  if (first.status === 401 && refreshToken) {
    const refreshed = await refreshTokenValue(base, refreshToken, timeoutMs, fetchImpl);
    if (!refreshed.ok) return refreshed;
    const second = await request(refreshed.accessToken);
    if (second.ok) return { ok: true, catalog: second.body };
    first = second;
  }

  if (first.status === 401) {
    return {
      ok: false,
      result: {
        ok: false,
        code: "AUTH",
        error: "ERP catalog request was rejected (401). The portal token is missing, expired, or invalid.",
      },
    };
  }
  if (first.status === 429) {
    return {
      ok: false,
      result: {
        ok: false,
        code: "HTTP",
        error: "ERP catalog rate limited the request (429). Wait a moment and retry.",
      },
    };
  }
  return {
    ok: false,
    result: {
      ok: false,
      code: "HTTP",
      error: `ERP catalog request failed (${first.status || "network"}): ${first.message}`,
    },
  };
}

export async function fetchErpInventory(options: FetchOptions): Promise<InventoryTestResult> {
  const base = normalizeBase(options.apiUrl);
  const timeoutMs = options.timeoutMs ?? 15000;
  const fetchImpl = options.fetchImpl ?? fetch;

  if (!base) {
    return {
      ok: false,
      code: "CONFIG",
      error:
        "ERP API URL is not set. Set ERP_API_URL to the ERP backend root (for example http://localhost:3000).",
    };
  }

  let accessToken = options.accessToken?.trim() ?? "";
  let refreshToken = options.refreshToken?.trim() ?? "";

  if (!accessToken) {
    if (refreshToken) {
      const refreshed = await refreshTokenValue(base, refreshToken, timeoutMs, fetchImpl);
      if (!refreshed.ok) return refreshed.result;
      accessToken = refreshed.accessToken;
      refreshToken = refreshed.refreshToken;
    } else if (options.email && options.password) {
      const loggedIn = await login(base, options.email, options.password, timeoutMs, fetchImpl);
      if (!loggedIn.ok) return loggedIn.result;
      accessToken = loggedIn.accessToken;
      refreshToken = loggedIn.refreshToken;
    } else {
      return {
        ok: false,
        code: "CONFIG",
        error:
          "ERP portal credentials are not set. Set ERP_PORTAL_EMAIL and ERP_PORTAL_PASSWORD, or provide ERP_PORTAL_ACCESS_TOKEN/ERP_PORTAL_REFRESH_TOKEN.",
      };
    }
  }

  const fetched = await fetchCatalog(base, accessToken, refreshToken, timeoutMs, fetchImpl);
  if (!fetched.ok) return fetched.result;

  const catalog = Array.isArray(fetched.catalog)
    ? fetched.catalog
    : isRecord(fetched.catalog) && Array.isArray(fetched.catalog.data)
      ? fetched.catalog.data
      : null;

  if (!catalog) {
    return {
      ok: false,
      code: "PARSE",
      error: "Unexpected ERP catalog response: expected an array of items.",
    };
  }

  const normalized = normalizeErpCatalog(catalog);
  if (!normalized.ok) return normalized;

  return {
    ...normalized,
    ok: true,
    fetchedAt: new Date().toISOString(),
    endpoint: `${base}/api/portal/catalog`,
  };
}