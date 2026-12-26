import { TAX_GROUP_COLORS } from "../constants/colors";
import { CITY_TAX_LABELS } from "../data/cityTaxData";

// Washington taxes no income except long-term capital gains.
const GAINS_TAXES = ["LTCG Tax", "NIIT", "Washington Income Tax"];
const FEDERAL_INCOME_TAXES = ["Federal Income Tax", "Alternative Minimum Tax"];
const FEDERAL_PAYROLL_TAXES = [
  "Social Security Tax",
  "Medicare Tax",
  "Additional Medicare Tax",
];

const MIN_CHART_INCOME = 100000;
// Split a step of income until its tax is within this many dollars of a
// straight line, which finds where each rate changes...
const MAX_ERROR = 0.5;
// ...or until it is this narrow. What is left then is a jump: tax that is all
// due at one income, such as when a credit ends.
const MIN_WIDTH = 1;
// Smaller jumps are not worth pointing out.
const MIN_JUMP = 25;

const groupOf = (name) => {
  if (FEDERAL_INCOME_TAXES.includes(name)) return "federal";
  if (GAINS_TAXES.includes(name)) return "gains";
  if (FEDERAL_PAYROLL_TAXES.includes(name) || name.endsWith("Payroll Tax")) {
    return "payroll";
  }
  return "state";
};

/**
 * Fold a `calculateTax` breakdown into federal income, payroll, capital gains, and
 * state (and city) income tax, as `{ id, label, color, amount, taxes: [[name, amount]] }`.
 * `taxes` leaves out the ones that are zero.
 */
export function groupTaxes(breakdown, stateName) {
  const localTax = Object.keys(breakdown).find((name) =>
    CITY_TAX_LABELS.has(name),
  );
  const localKind = localTax?.endsWith("County Tax") ? "county" : "city";
  const labels = {
    federal: "Federal income",
    payroll: "Payroll",
    gains: "Capital gains",
    state: localTax
      ? `${stateName} and ${localKind} income`
      : `${stateName} income`,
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

/** Smallest 1, 2 or 5 times a power of ten that is at least `value` (min 1). */
function roundStepUp(value) {
  const magnitude = 10 ** Math.floor(Math.log10(Math.max(1, value)));
  return [1, 2, 5, 10].map((m) => m * magnitude).find((s) => s >= value) || 1;
}

/**
 * Cover the income between two `{ income, taxes }` points with segments of one
 * rate each, as `{ from, to, rates }`.
 */
function splitByRate(from, to, taxAt) {
  const width = to.income - from.income;
  const rates = ratesBetween(from.taxes, to.taxes, width);
  if (width <= MIN_WIDTH) return [{ from, to, rates }];

  const middle = (from.income + to.income) / 2;
  const mid = { income: middle, taxes: taxAt(middle) };
  const firstHalf = ratesBetween(from.taxes, mid.taxes, width / 2);
  const isStraight = rates.every(
    (rate, i) => (Math.abs(firstHalf[i] - rate) * width) / 2 < MAX_ERROR,
  );
  if (isStraight) return [{ from, to, rates }];
  return [...splitByRate(from, mid, taxAt), ...splitByRate(mid, to, taxAt)];
}

const sum = (values) => values.reduce((total, value) => total + value, 0);

/**
 * Next-dollar and average tax rates as one kind of income goes from zero to
 * about twice `income`, with `otherIncome` held fixed. `taxAt(income)` returns
 * the breakdown for that much of it. Has a point at about 200 round steps, at
 * `income` itself, and wherever a rate changes.
 *
 * @returns {{incomes: number[], averageRates: number[], groupRates: number[][],
 *   nextRates: number[], jumps: {income: number, amount: number,
 *   rate: number}[]}} `groupRates` holds a list per tax group, whose values each
 *   cover the income from that point to the next. `nextRates` holds each group's
 *   rounded rate at `income`. `jumps` are one-time taxes left out of the rates,
 *   with the total rate they sit on.
 */
export function taxRateSeries({ income: current, otherIncome, taxAt }) {
  const range = Math.max(MIN_CHART_INCOME, 2 * current);
  const step = roundStepUp(range / 200);
  const grid = Array.from(
    { length: Math.ceil(range / step) + 1 },
    (_, i) => i * step,
  );
  if (!grid.includes(current)) {
    grid.push(current);
    grid.sort((a, b) => a - b);
  }

  const gridPoints = grid.map((income) => ({ income, taxes: taxAt(income) }));
  const segments = gridPoints
    .slice(1)
    .flatMap((to, i) => splitByRate(gridPoints[i], to, taxAt));

  const jumps = [];
  const points = [];
  segments.forEach(({ from, to, rates }, i) => {
    const neighbor = points[points.length - 1] ?? segments[i + 1];
    const width = to.income - from.income;
    const amount = (sum(rates) - sum(neighbor.rates)) * width;
    const isJump = width <= MIN_WIDTH && Math.abs(amount) > MAX_ERROR / 2;
    if (isJump && Math.abs(amount) >= MIN_JUMP) {
      jumps.push({ income: to.income, amount, rate: sum(neighbor.rates) });
    }
    points.push({ ...from, rates: isJump ? neighbor.rates : rates });
  });
  // The last point only ends the last step, so it repeats that step's rates.
  points.push({
    ...gridPoints[gridPoints.length - 1],
    rates: points[points.length - 1].rates,
  });

  return {
    incomes: points.map(({ income }) => income),
    averageRates: points.map(({ income, taxes }) => {
      const total = income + otherIncome;
      return total > 0 ? taxes["Total Tax"] / total : 0;
    }),
    groupRates: points[0].rates.map((_, group) =>
      points.map(({ rates }) => rates[group]),
    ),
    nextRates: points
      .find(({ income }) => income === current)
      .rates.map(roundRate),
    jumps,
  };
}
