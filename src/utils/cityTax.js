import { FilingStatusEnum, TAX_YEAR } from "../constants";
import { getCityOptions } from "../data/cityTaxData";
import {
  adjustIncomes,
  calculateStateIncomeTax,
  calculateTaxFromBrackets,
  netCapitalLosses,
} from "../taxFunctions";

/** True when living in the city and only working there are taxed differently. */
export const hasCommuterRate = ({ resident, nonresident }) =>
  Boolean(resident && nonresident) &&
  (resident.rate !== nonresident.rate || resident.base !== nonresident.base);

const wageExclusion = (wages, exclusions = []) =>
  exclusions.find(({ upTo }) => wages <= upTo)?.amount || 0;

/**
 * City or county income tax as `{ label, amount }`, or null when none applies.
 *
 * `city` is `{ id, worksOnly, rate }`: `worksOnly` is true for commuters, and
 * `rate` (a fraction) is only used by the "Other" option. `earners` lists each
 * earner's ordinary income, and `spouses` is as in `calculateStateIncomeTax`.
 */
export function calculateCityTax({
  taxYear = TAX_YEAR,
  city,
  stateJurisdiction,
  filingStatus,
  earners,
  shortTermCapitalGains,
  longTermCapitalGains,
  deductionType,
  itemizedDeduction,
  people65 = 0,
  earnedIncome = null,
  spouses = null,
}) {
  const data = getCityOptions(stateJurisdiction, taxYear).find(
    ({ id }) => id === city?.id,
  );
  if (!data) return null;

  const sum = (amounts) => amounts.reduce((total, amount) => total + amount, 0);
  const wages = sum(earners);
  const incomes = {
    taxYear,
    jurisdiction: stateJurisdiction,
    filingStatus,
    ordinaryIncome: wages,
    shortTermCapitalGains,
    longTermCapitalGains,
    deductionType,
    itemizedDeduction,
    people65,
    earnedIncome,
    spouses,
  };
  const result = (amount) => ({ label: data.label, amount });

  if (data.isOther) return result(wages * Math.max(0, city.rate || 0));
  if (data.wholeIncomeRates) {
    const income = sum(adjustIncomes(incomes));
    const row = data.wholeIncomeRates[filingStatus].find(
      ({ bracketStart }) => income > bracketStart,
    );
    return result(row ? income * row.rate : 0);
  }
  if (data.brackets) {
    return result(
      calculateTaxFromBrackets(
        sum(adjustIncomes(incomes)),
        data.brackets[filingStatus],
      ),
    );
  }

  const rule = city.worksOnly ? data.nonresident : data.resident;
  if (rule.base === "stateTax") {
    return result(calculateStateIncomeTax(incomes) * rule.rate);
  }

  const income =
    rule.base === "allIncome"
      ? sum(netCapitalLosses(incomes))
      : sum(
          earners.map((earned) =>
            Math.max(0, earned - wageExclusion(earned, rule.wageExclusions)),
          ),
        );
  const people =
    filingStatus === FilingStatusEnum.MARRIED_FILING_JOINTLY.name ? 2 : 1;
  return result(
    Math.max(0, income - people * (rule.exemption || 0)) * rule.rate,
  );
}
