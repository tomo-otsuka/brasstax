// Generic data and ledger math helpers for Mega-Cap IPO actual closing prices
// and passive index fund lot tracking.
//
// If `closes` is emptied entirely, every consumer below degrades gracefully
// (returns null / empty), and the page falls back to slider-driven behavior
// everywhere.

/**
 * Look up the recorded close for a given YYYY-MM-DD date string.
 * Returns the close (number) or null if not recorded.
 */
export const getActualClose = (dateStr, closes) => {
  if (!dateStr || !closes) return null;
  const close = closes[dateStr];
  return typeof close === "number" && isFinite(close) ? close : null;
};

/**
 * Returns the most recent recorded close as { date, close }, or null if no
 * closes are recorded.
 */
export const getLatestActual = (closes) => {
  if (!closes) return null;
  const dates = Object.keys(closes).sort();
  if (dates.length === 0) return null;
  const date = dates[dates.length - 1];
  return { date, close: closes[date] };
};

/**
 * Core ledger math for a single purchase lot:
 * - impliedSharesB: capital deployed (in $B) divided by the buy price,
 *   i.e. billions of shares implied by that dollar amount.
 * - markToMarketB: paper P&L in $B versus the latest actual close, assuming
 *   the lot is still held (fund creations/redemptions aren't modeled).
 * - percentChange: that same paper return, as a percent, versus the buy price.
 *
 * Returns null if any input is missing/invalid, so callers can render
 * "no ledger yet" instead of NaN/Infinity when actuals aren't available.
 */
export const computeLedgerEntry = ({
  buyPrice,
  capitalDeployedB,
  latestClose,
}) => {
  if (
    typeof buyPrice !== "number" ||
    !isFinite(buyPrice) ||
    buyPrice <= 0 ||
    typeof capitalDeployedB !== "number" ||
    !isFinite(capitalDeployedB) ||
    typeof latestClose !== "number" ||
    !isFinite(latestClose)
  ) {
    return null;
  }

  const impliedSharesB = capitalDeployedB / buyPrice;
  const markToMarketB = impliedSharesB * (latestClose - buyPrice);
  const percentChange = ((latestClose - buyPrice) / buyPrice) * 100;

  return {
    buyPrice,
    capitalDeployedB,
    impliedSharesB,
    latestClose,
    markToMarketB,
    percentChange,
  };
};

/**
 * Build purchase lots for one fund from weight-changing events.
 *
 * Each event: { date, floatBeforePct, floatAfterPct }. floatBeforePct of
 * null marks the fund's inclusion (weight goes from 0 to the full weight at
 * floatAfterPct); later events are float increases, where the fund buys only
 * the incremental weight. `weightPct(price, floatPct)` is the fund's index
 * weight formula in percent.
 *
 * A lot is only created for events whose date has a recorded close — future
 * or unrecorded dates produce no lot yet, so the ledger grows automatically
 * as new closes are entered.
 *
 * `disclosedLot` (optional): an actual reported position — { date, buyPrice,
 * sharesB } — that replaces the formula-computed lot for the inclusion event
 * on that same date. Every other event (float changes) still uses the formula.
 */
export const buildLots = ({
  events,
  aumB,
  weightPct,
  closes,
  disclosedLot = null,
}) => {
  const lots = [];
  (events || []).forEach((event) => {
    const price = getActualClose(event.date, closes);
    if (price === null) return;
    const isInclusionEvent = event.floatBeforePct === null;
    if (isInclusionEvent && disclosedLot && disclosedLot.date === event.date) {
      lots.push({
        date: event.date,
        buyPrice: disclosedLot.buyPrice,
        capitalDeployedB: disclosedLot.sharesB * disclosedLot.buyPrice,
        source: "disclosed",
      });
      return;
    }
    const weightBefore = isInclusionEvent
      ? 0
      : weightPct(price, event.floatBeforePct);
    const weightAfter = weightPct(price, event.floatAfterPct);
    const capitalDeployedB = aumB * ((weightAfter - weightBefore) / 100);
    if (capitalDeployedB > 1e-9) {
      lots.push({ date: event.date, buyPrice: price, capitalDeployedB });
    }
  });
  return lots;
};

/**
 * Aggregate a fund's lots against the latest close: per-lot ledger entries
 * plus totals and the share-weighted average buy price. Returns null when
 * there are no valid lots (e.g. no closes recorded, or no latest close), so
 * callers can hide the ledger UI entirely.
 */
export const aggregateLots = (lots, latestClose) => {
  if (!lots || lots.length === 0) return null;
  const entries = lots
    .map((lot) =>
      computeLedgerEntry({
        buyPrice: lot.buyPrice,
        capitalDeployedB: lot.capitalDeployedB,
        latestClose,
      }),
    )
    .map((entry, i) => (entry === null ? null : { ...lots[i], ...entry }))
    .filter((entry) => entry !== null);
  if (entries.length === 0) return null;

  const totalDeployedB = entries.reduce((s, e) => s + e.capitalDeployedB, 0);
  const totalSharesB = entries.reduce((s, e) => s + e.impliedSharesB, 0);
  const totalMarkToMarketB = entries.reduce((s, e) => s + e.markToMarketB, 0);
  const avgBuyPrice = totalDeployedB / totalSharesB;
  const percentChange = ((latestClose - avgBuyPrice) / avgBuyPrice) * 100;

  return {
    lots: entries,
    totalDeployedB,
    totalMarkToMarketB,
    avgBuyPrice,
    latestClose,
    percentChange,
  };
};
