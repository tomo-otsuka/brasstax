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

/**
 * Format a whole-dollar difference with an explicit sign: "+$1,234",
 * "-$1,234", or "$0" when it rounds to zero.
 */
export function formatSignedCurrency(value) {
  const rounded = Math.round(
    Number.isFinite(Number(value)) ? Number(value) : 0,
  );
  if (rounded === 0) return formatCurrency(0);
  return `${rounded > 0 ? "+" : "-"}${formatCurrency(Math.abs(rounded))}`;
}

/** Format an ISO date ("2026-04-15") as "April 15, 2026". */
export function formatLongDate(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
