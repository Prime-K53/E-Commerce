/**
 * All money in Prime Printing is whole Malawi Kwacha (no cents).
 * 15000 -> "MK 15,000"
 */
export function formatMWK(amount: number): string {
  return `MK ${new Intl.NumberFormat("en-US").format(Math.round(amount))}`;
}
