import { TAX_GROUP_COLORS } from "../constants/colors";
import { CITY_TAX_LABELS } from "../data/cityTaxData";

const FEDERAL_INCOME_TAXES = ["Federal Income Tax", "LTCG Tax", "NIIT"];
const FEDERAL_PAYROLL_TAXES = [
  "Social Security Tax",
  "Medicare Tax",
  "Additional Medicare Tax",
];

// Dollars added to measure a "next dollar" rate, which evens out cents.
const NEXT_DOLLARS = 100;
const MIN_CHART_INCOME = 100000;

const groupOf = (name) => {
  if (FEDERAL_INCOME_TAXES.includes(name)) return "federal";
  if (FEDERAL_PAYROLL_TAXES.includes(name) || name.endsWith("Payroll Tax")) {
    return "payroll";
  }
  return "state";
};

/**
 * Fold a `calculateTax` breakdown into federal income, payroll, and state (and
 * city) income tax, as `{ id, label, color, amount, taxes: [[name, amount]] }`.
 * `taxes` leaves out the ones that are zero.
 */
export function groupTaxes(breakdown, stateName) {
  const hasCity = Object.keys(breakdown).some((name) =>
    CITY_TAX_LABELS.has(name),
  );
  const labels = {
    federal: "Federal income",
    payroll: "Payroll",
    state: hasCity ? `${stateName} and city income` : `${stateName} income`,
  };
  return Object.entries(labels).map(([id, label]) => {
    const taxes = Object.entries(breakdown).filter(
      ([name, amount]) =>
        name !== "Total Tax" && groupOf(name) === id && amount !== 0,
    );
    return {
      id,
      label,
      color: TAX_GROUP_COLORS[id],
      amount: taxes.reduce((sum, [, amount]) => sum + amount, 0),
      taxes,
    };
  });
}

const groupAmounts = (breakdown) =>
  groupTaxes(breakdown, "").map(({ amount }) => amount);

const ratesBetween = (from, to, dollars) => {
  const before = groupAmounts(from);
  return groupAmounts(to).map((amount, i) => (amount - before[i]) / dollars);
};

/**
 * Round a rate to a tenth of a percent, the precision shown everywhere, so that
 * figures add up. Clears float noise first, so that 7.65% always rounds up.
 */
export const roundRate = (rate) =>
  Math.round(Number((rate * 1000).toFixed(6))) / 1000;

/**
 * Rounded share of the next dollar of ordinary income that each group of taxes
 * takes, in `groupTaxes` order. `taxAt(ordinaryIncome)` returns a breakdown.
 */
export const nextDollarRates = (ordinaryIncome, taxAt) =>
  ratesBetween(
    taxAt(ordinaryIncome),
    taxAt(ordinaryIncome + NEXT_DOLLARS),
    NEXT_DOLLARS,
  ).map(roundRate);

/** Smallest 1, 2 or 5 times a power of ten that is at least `value` (min 1). */
function roundStepUp(value) {
  const magnitude = 10 ** Math.floor(Math.log10(Math.max(1, value)));
  return [1, 2, 5, 10].map((m) => m * magnitude).find((s) => s >= value) || 1;
}

/**
 * Next-dollar and average tax rates as ordinary income goes from zero to about
 * twice `ordinaryIncome`, with `otherIncome` (gains) held fixed. Samples up to
 * about 200 round steps, plus `ordinaryIncome` itself.
 *
 * @returns {{incomes: number[], averageRates: number[],
 *   groupRates: number[][]}} `groupRates` holds a list per tax group, whose
 *   values each cover the income from that point to the next
 */
export function taxRateSeries({ ordinaryIncome, otherIncome, taxAt }) {
  const range = Math.max(MIN_CHART_INCOME, 2 * ordinaryIncome);
  const step = roundStepUp(range / 200);
  const incomes = Array.from(
    { length: Math.ceil(range / step) + 1 },
    (_, i) => i * step,
  );
  if (!incomes.includes(ordinaryIncome)) {
    incomes.push(ordinaryIncome);
    incomes.sort((a, b) => a - b);
  }

  const taxes = incomes.map(taxAt);
  const averageRates = incomes.map((income, i) => {
    const total = income + otherIncome;
    return total > 0 ? taxes[i]["Total Tax"] / total : 0;
  });
  const ratesByPoint = incomes
    .slice(1)
    .map((income, i) =>
      ratesBetween(taxes[i], taxes[i + 1], income - incomes[i]),
    );
  // The last point only ends the last step, so it repeats that step's rates.
  ratesByPoint.push(ratesByPoint[ratesByPoint.length - 1]);
  const groupRates = ratesByPoint[0].map((_, group) =>
    ratesByPoint.map((rates) => rates[group]),
  );

  return { incomes, averageRates, groupRates };
}
