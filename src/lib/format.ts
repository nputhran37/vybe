export type CurrencyFormatOptions = {
  /** Show decimals when non-zero (default: false for whole rupee prices). */
  showDecimals?: boolean;
};

/**
 * Formats a number in Indian numbering format with the rupee symbol.
 * Example: 1299 -> "₹1,299", 12499 -> "₹12,499", 125000 -> "₹1,25,000".
 */
export function formatINR(
  amount: number,
  options: CurrencyFormatOptions = {}
): string {
  const safe = Number.isFinite(amount) ? Math.round(amount * 100) / 100 : 0;
  const hasDecimals = safe % 1 !== 0;
  const fractionDigits = options.showDecimals && hasDecimals ? 2 : 0;

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(safe);
}

/**
 * Computes rounded discount percentage from MRP and selling price.
 */
export function getDiscountPercent(mrp: number, price: number): number {
  if (mrp <= 0 || price >= mrp) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

/**
 * Formats an ISO date string into a readable Indian date, e.g. "24 Dec 2026".
 */
export function formatDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

/**
 * Formats an ISO timestamp into date and time, e.g. "20 Dec 2026, 12:50 AM".
 */
export function formatDateTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}
