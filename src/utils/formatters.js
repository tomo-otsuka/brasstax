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

const COMPACT_UNITS = [
  ["T", 1e12],
  ["B", 1e9],
  ["M", 1e6],
  ["K", 1e3],
];

/**
 * Format large dollar amounts concisely ($1.2T, $3.4B, $5.6M, $7.8K).
 */
export function formatCompactCurrency(value) {
  const safeValue = Number.isFinite(Number(value)) ? Number(value) : 0;
  const sign = safeValue < 0 ? "-" : "";
  const abs = Math.abs(safeValue);
  // Round first, so that $999,999 is $1.0M and not $1000.0K.
  const unit = COMPACT_UNITS.find(
    ([, size]) => Math.round((abs / size) * 10000) >= 10000,
  );
  if (!unit) return formatCurrency(safeValue);
  const [suffix, size] = unit;
  return `${sign}$${(abs / size).toFixed(1)}${suffix}`;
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
