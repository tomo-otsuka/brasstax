/**
 * Format a numeric value as USD currency, guarding against non-finite numbers.
 */
export function formatCurrency(
  value,
  { minimumFractionDigits = 0, maximumFractionDigits = 0 } = {},
) {
  const safeValue = Number.isFinite(Number(value)) ? Number(value) : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(safeValue);
}

/**
 * Format large dollar amounts concisely ($1.2T, $3.4B, $5.6M, $7.8K).
 */
export function formatCompactCurrency(value) {
  const safeValue = Number.isFinite(Number(value)) ? Number(value) : 0;
  const sign = safeValue < 0 ? "-" : "";
  const abs = Math.abs(safeValue);
  if (abs >= 1e12) return `${sign}$${(abs / 1e12).toFixed(1)}T`;
  if (abs >= 1e9) return `${sign}$${(abs / 1e9).toFixed(1)}B`;
  if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(1)}M`;
  if (abs >= 1e3) return `${sign}$${(abs / 1e3).toFixed(1)}K`;
  return formatCurrency(safeValue);
}
