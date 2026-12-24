import {
  FEDERAL_INCOME_TAX_BRACKETS,
  FEDERAL_STANDARD_DEDUCTIONS,
} from "../data/federalTaxData";
import { TAX_YEAR } from "../constants";
import { calculateFederalIncomeTax as federalIncomeTax } from "../taxFunctions";

// IRS supplemental wage withholding: 22% up to $1M, 37% above. The $1M counts
// all supplemental wages from one employer in the calendar year.
export const SUPPLEMENTAL_RATE = 0.22;
export const SUPPLEMENTAL_RATE_OVER_THRESHOLD = 0.37;
export const SUPPLEMENTAL_THRESHOLD = 1000000;

/** Federal income tax withheld on a bonus under the supplemental flat rate. */
export function supplementalWithholding(bonus) {
  if (bonus <= SUPPLEMENTAL_THRESHOLD) return bonus * SUPPLEMENTAL_RATE;
  return (
    SUPPLEMENTAL_THRESHOLD * SUPPLEMENTAL_RATE +
    (bonus - SUPPLEMENTAL_THRESHOLD) * SUPPLEMENTAL_RATE_OVER_THRESHOLD
  );
}

/**
 * Compare the federal income tax withheld on a bonus with the tax it actually
 * adds on top of the salary.
 *
 * @returns {{actualTaxOnBonus: number, withheldOnBonus: number,
 *   marginalRate: number, difference: number}} marginalRate is in percent;
 *   a positive difference means over-withholding (refund).
 */
export function analyzeBonus({
  taxYear = TAX_YEAR,
  annualSalary,
  bonusAmount,
  filingStatus,
}) {
  const salary = Math.max(0, annualSalary);
  const bonus = Math.max(0, bonusAmount);

  const actualTaxOnBonus =
    federalIncomeTax(salary + bonus, filingStatus, taxYear) -
    federalIncomeTax(salary, filingStatus, taxYear);
  const withheldOnBonus = supplementalWithholding(bonus);

  return {
    actualTaxOnBonus,
    withheldOnBonus,
    marginalRate: bonus > 0 ? (actualTaxOnBonus / bonus) * 100 : 0,
    difference: withheldOnBonus - actualTaxOnBonus,
  };
}

/**
 * Split a bonus across the federal brackets it falls in, lowest rate first.
 * A rate of 0 is the part covered by the standard deduction.
 *
 * @returns {{rate: number, amount: number, tax: number}[]}
 */
export function bonusTaxByBracket({
  taxYear = TAX_YEAR,
  annualSalary,
  bonusAmount,
  filingStatus,
}) {
  const salary = Math.max(0, annualSalary);
  const total = salary + Math.max(0, bonusAmount);
  const deduction = FEDERAL_STANDARD_DEDUCTIONS[taxYear][filingStatus];
  const bands = [
    { start: 0, rate: 0 },
    ...FEDERAL_INCOME_TAX_BRACKETS[taxYear][filingStatus]
      .map(({ bracketStart, rate }) => ({
        start: bracketStart + deduction,
        rate,
      }))
      .sort((a, b) => a.start - b.start),
  ];

  return bands
    .map(({ start, rate }, i) => {
      const end = bands[i + 1]?.start ?? Infinity;
      const amount = Math.min(total, end) - Math.max(salary, start);
      return { rate, amount, tax: amount * rate };
    })
    .filter(({ amount }) => amount > 0);
}
