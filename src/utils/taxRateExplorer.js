import { calculateTax } from "../taxFunctions";
import { DeductionTypeEnum, JurisdictionEnum } from "../constants";

/**
 * Federal + state (and optional city) tax breakdown on the first `income`
 * dollars of a mix of ordinary income, short-term and long-term gains, stacked
 * in that order (ordinary income fills first, LTCG sits on top).
 */
export function taxOnFirstDollars({
  income,
  ordinaryIncome,
  shortTermCapitalGains,
  longTermCapitalGains,
  filingStatus,
  selectedState,
  city = null,
}) {
  const ordinary = Math.min(income, ordinaryIncome);
  const shortTerm = Math.max(
    0,
    Math.min(income - ordinary, shortTermCapitalGains),
  );
  const longTerm = Math.max(
    0,
    Math.min(income - ordinary - shortTerm, longTermCapitalGains),
  );

  return calculateTax({
    jurisdiction: JurisdictionEnum.FEDERAL.name,
    filingStatus,
    ordinaryIncome: ordinary,
    shortTermCapitalGains: shortTerm,
    longTermCapitalGains: longTerm,
    deductionType: DeductionTypeEnum.STANDARD.name,
    itemizedDeduction: 0,
    taxCredits: 0,
    stateJurisdiction: selectedState,
    city,
  });
}

/** Smallest 1, 2 or 5 times a power of ten that is at least `value` (min 1). */
function roundStepUp(value) {
  const magnitude = 10 ** Math.floor(Math.log10(Math.max(1, value)));
  return [1, 2, 5, 10].map((m) => m * magnitude).find((s) => s >= value) || 1;
}

/**
 * Sample `taxAt(income)` every round step of income (up to 200) from 0 to `totalIncome` and
 * return, per point, the effective tax rate and each tax's marginal rate
 * over the preceding step.
 *
 * @param {number} totalIncome
 * @param {(income: number) => object} taxAt tax breakdown with a "Total Tax" key
 * @returns {{labels: number[], effectiveRates: number[],
 *   marginalRatesByTax: Object<string, number[]>}}
 */
export function marginalRateSeries(totalIncome, taxAt) {
  const stepSize = roundStepUp(totalIncome / 200);
  const steps = totalIncome > 0 ? Math.ceil(totalIncome / stepSize) : 0;
  const labels = Array.from({ length: steps + 1 }, (_, x) =>
    Math.min(totalIncome, x * stepSize),
  );

  const effectiveRates = [];
  const marginalRatesByTax = {};
  let previousTaxes;
  let previousLabel = 0;

  labels.forEach((label, i) => {
    const currentTaxes = taxAt(label);
    effectiveRates.push(label === 0 ? 0 : currentTaxes["Total Tax"] / label);

    const delta = i === 0 ? stepSize : Math.max(1, label - previousLabel);
    Object.entries(currentTaxes).forEach(([name, value]) => {
      if (name === "Total Tax") return;
      if (!marginalRatesByTax[name]) marginalRatesByTax[name] = [];
      const taxAmount = value - (previousTaxes ? previousTaxes[name] : 0);
      marginalRatesByTax[name].push(taxAmount / delta);
    });

    previousTaxes = currentTaxes;
    previousLabel = label;
  });

  return { labels, effectiveRates, marginalRatesByTax };
}
