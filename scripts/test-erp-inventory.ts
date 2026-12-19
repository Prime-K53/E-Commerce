import "dotenv/config";
import { fetchErpInventory } from "../src/lib/erp-inventory";
import { formatMWK } from "../src/lib/money";

async function main() {
  const json = process.argv.includes("--json");
  const result = await fetchErpInventory({
    apiUrl: process.env.ERP_API_URL || "http://localhost:3000",
    email: process.env.ERP_PORTAL_EMAIL || undefined,
    password: process.env.ERP_PORTAL_PASSWORD || undefined,
    accessToken: process.env.ERP_PORTAL_ACCESS_TOKEN || undefined,
    refreshToken: process.env.ERP_PORTAL_REFRESH_TOKEN || undefined,
    timeoutMs: Number(process.env.ERP_INVENTORY_TIMEOUT_MS ?? 15000),
  });

  if (json) {
    console.log(JSON.stringify(result, null, 2));
    process.exitCode = result.ok ? 0 : 1;
    return;
  }

  if (!result.ok) {
    console.error(`ERP inventory test failed (${result.code}): ${result.error}`);
    if (result.code === "CONFIG") {
      console.error(
        "\nConfigure ERP_API_URL, plus either ERP_PORTAL_EMAIL/ERP_PORTAL_PASSWORD or ERP_PORTAL_ACCESS_TOKEN/ERP_PORTAL_REFRESH_TOKEN."
      );
      console.error("Example: ERP_API_URL=http://localhost:3000 ERP_PORTAL_EMAIL=... ERP_PORTAL_PASSWORD=... npm run inventory:test");
    }
    if (result.code === "TWO_FACTOR") {
      console.error("\nUse a 2FA-disabled test portal account or provide an access token.");
    }
    process.exitCode = 1;
    return;
  }

  console.log(`ERP inventory test — ${result.fetchedAt}`);
  console.log(`Endpoint: ${result.endpoint}`);
  console.log(`Items: ${result.itemCount} | Variants: ${result.variantCount}`);
  console.log(
    `Types: ${
      Object.entries(result.summary.byType)
        .map(([type, count]) => `${type} (${count})`)
        .join(", ") || "none"
    }`
  );
  console.log(
    `Out of stock: ${result.summary.outOfStockItems} | Items with variants: ${result.summary.itemsWithVariants} | Missing item SKU: ${result.summary.missingItemSku} | Missing variant SKU: ${result.summary.missingVariantSku} | Inactive variants: ${result.summary.inactiveVariants}`
  );

  if (result.warnings.length > 0) {
    console.log(`\nWarnings (${result.warnings.length}):`);
    for (const warning of result.warnings.slice(0, 50)) console.log(`- ${warning}`);
    if (result.warnings.length > 50) {
      console.log(`- ... and ${result.warnings.length - 50} more`);
    }
  }

  if (result.items.length === 0) {
    console.log("\nThe ERP catalog returned no sellable items. Raw materials are excluded by the ERP, and this can also mean the connected ERP/cloud has an empty catalog or the account is not returning data.");
    return;
  }

  console.log("\nSKU\tName\tType\tUnit\tPrice\tStock / variants");
  for (const item of result.items) {
    const stock = item.hasVariants
      ? item.variants
          .filter((variant) => variant.active)
          .map((variant) => `${variant.name}: ${variant.stock}`)
          .join(" | ") || "no active variants"
      : `parent: ${item.parentQuantity}`;
    console.log(
      [
        item.sku ?? "",
        item.name,
        item.type,
        item.unit,
        formatMWK(item.price),
        stock,
      ].join("\t")
    );
  }
}

main();