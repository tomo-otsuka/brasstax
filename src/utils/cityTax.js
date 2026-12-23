import { FilingStatusEnum } from "../constants";
import { getCityOptions } from "../data/cityTaxData";
import {
  adjustIncomes,
  calculateIncomeTax,
  calculateTaxFromBrackets,
} from "../taxFunctions";

/** True when living in the city and only working there are taxed differently. */
export const hasCommuterRate = ({ resident, nonresident }) =>
  Boolean(resident && nonresident) &&
  (resident.rate !== nonresident.rate || resident.base !== nonresident.base);

const wageExclusion = (wages, exclusions = []) =>
  exclusions.find(({ upTo }) => wages <= upTo)?.amount || 0;

/**
 * City income tax as `{ label, amount }`, or null when no city applies.
 *
 * `city` is `{ id, worksOnly, rate }`: `worksOnly` is true for commuters, and
 * `rate` (a fraction) is only used by the "Other" option. `earners` lists each
 * earner's ordinary income.
 */
export function calculateCityTax({
  city,
  stateJurisdiction,
  filingStatus,
  earners,
  shortTermCapitalGains,
  longTermCapitalGains,
  deductionType,
  itemizedDeduction,
}) {
  const data = getCityOptions(stateJurisdiction).find(
    ({ id }) => id === city?.id,
  );
  if (!data) return null;

  const wages = earners.reduce((sum, income) => sum + income, 0);
  const taxableIncomes = (deduction) => {
    const [ordinaryIncome, shortTerm, longTerm] = adjustIncomes({
      jurisdiction: stateJurisdiction,
      filingStatus,
      ordinaryIncome: wages,
      shortTermCapitalGains,
      longTermCapitalGains,
      ...deduction,
    });
    return {
      ordinaryIncome,
      shortTermCapitalGains: shortTerm,
      longTermCapitalGains: longTerm,
    };
  };
  const sumIncomes = (incomes) =>
    Object.values(incomes).reduce((sum, income) => sum + income, 0);
  const stateDeduction = { deductionType, itemizedDeduction };
  const result = (amount) => ({ label: data.label, amount });

  if (data.isOther) return result(wages * Math.max(0, city.rate || 0));
  if (data.brackets) {
    return result(
      calculateTaxFromBrackets(
        sumIncomes(taxableIncomes(stateDeduction)),
        data.brackets[filingStatus],
      ),
    );
  }

  const rule = city.worksOnly ? data.nonresident : data.resident;
  if (rule.base === "stateTax") {
    const stateTax = calculateIncomeTax({
      jurisdiction: stateJurisdiction,
      filingStatus,
      ...taxableIncomes(stateDeduction),
    });
    return result(stateTax * rule.rate);
  }

  const income =
    rule.base === "allIncome"
      ? sumIncomes(taxableIncomes({ deductionType: null }))
      : earners.reduce(
          (sum, earned) =>
            sum +
            Math.max(0, earned - wageExclusion(earned, rule.wageExclusions)),
          0,
        );
  const people =
    filingStatus === FilingStatusEnum.MARRIED_FILING_JOINTLY.name ? 2 : 1;
  return result(
    Math.max(0, income - people * (rule.exemption || 0)) * rule.rate,
  );
}
