import { calculateTax } from "../taxFunctions";
import { JurisdictionEnum } from "../constants";

// IRS supplemental wage withholding: 22% up to $1M, 37% above.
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

const federalIncomeTax = (income, filingStatus) =>
  calculateTax({
    jurisdiction: JurisdictionEnum.FEDERAL.name,
    filingStatus,
    ordinaryIncome: income,
  })["Federal Income Tax"];

/**
 * Compare the federal income tax withheld on a bonus with the tax it actually
 * adds on top of the salary.
 *
 * @returns {{actualTaxOnBonus: number, withheldOnBonus: number,
 *   marginalRate: number, difference: number}} marginalRate is in percent;
 *   a positive difference means over-withholding (refund).
 */
export function analyzeBonus({ annualSalary, bonusAmount, filingStatus }) {
  const salary = Math.max(0, annualSalary);
  const bonus = Math.max(0, bonusAmount);

  const actualTaxOnBonus =
    federalIncomeTax(salary + bonus, filingStatus) -
    federalIncomeTax(salary, filingStatus);
  const withheldOnBonus = supplementalWithholding(bonus);

  return {
    actualTaxOnBonus,
    withheldOnBonus,
    marginalRate: bonus > 0 ? (actualTaxOnBonus / bonus) * 100 : 0,
    difference: withheldOnBonus - actualTaxOnBonus,
  };
}
