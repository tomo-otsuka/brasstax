import {
  calculateTax,
  calculateDeduction,
  getMaxCapitalLossDeduction,
} from "../taxFunctions";
import { FilingStatusEnum, JurisdictionEnum } from "../constants";

// Annualization factors for the four estimated-tax periods (Form 2210 Sch. AI):
// income through Mar 31, May 31, Aug 31 and Dec 31.
export const ANNUALIZATION_MULTIPLIERS = [4, 2.4, 1.5, 1];

// Cumulative share of the annual obligation due by the end of each period.
export const FEDERAL_CUMULATIVE_DUE = [0.25, 0.5, 0.75, 1];
export const CALIFORNIA_CUMULATIVE_DUE = [0.3, 0.7, 0.7, 1];

const CURRENT_YEAR_SAFE_HARBOR = 0.9;

const isMfs = (filingStatus) =>
  filingStatus === FilingStatusEnum.MARRIED_FILING_SEPARATELY.name;

/**
 * Prior-year safe harbor: 100% of last year's tax, or 110% when prior-year AGI
 * exceeded $150k ($75k married filing separately).
 */
export function priorYearSafeHarbor({
  priorYearAgi,
  priorYearTax,
  filingStatus,
}) {
  const threshold = isMfs(filingStatus) ? 75000 : 150000;
  return priorYearTax * (priorYearAgi <= threshold ? 1 : 1.1);
}

/** California AGI at or above which the prior-year safe harbor is unavailable. */
export function californiaSafeHarborThreshold(filingStatus) {
  return isMfs(filingStatus) ? 500000 : 1000000;
}

/**
 * Estimated tax due through `timePeriod` (0-3) using the annualized income
 * method, optionally capped by the prior-year safe harbor.
 */
export function calculateEstimatedTaxes({
  jurisdiction,
  filingStatus,
  timePeriod,
  ordinaryIncome,
  shortTermCapitalGains,
  longTermCapitalGains,
  deductionType,
  itemizedDeductions,
  taxCreditsAnnual,
  includePriorYearCalculation,
  priorYearAgi,
  priorYearTax,
  withholding,
}) {
  const multiplier = ANNUALIZATION_MULTIPLIERS[timePeriod];
  const annualizedOrdinaryIncome = multiplier * ordinaryIncome;
  const annualizedShortTermCapitalGains = multiplier * shortTermCapitalGains;
  const annualizedLongTermCapitalGains = multiplier * longTermCapitalGains;
  const annualizedItemizedDeductions = multiplier * itemizedDeductions;

  const annualizedIncome =
    annualizedOrdinaryIncome +
    Math.max(
      annualizedShortTermCapitalGains + annualizedLongTermCapitalGains,
      getMaxCapitalLossDeduction(filingStatus),
    );

  const taxBreakdown = calculateTax({
    jurisdiction,
    filingStatus,
    ordinaryIncome: annualizedOrdinaryIncome,
    shortTermCapitalGains: annualizedShortTermCapitalGains,
    longTermCapitalGains: annualizedLongTermCapitalGains,
    deductionType,
    itemizedDeduction: annualizedItemizedDeductions,
    taxCredits: taxCreditsAnnual,
  });

  const deduction = calculateDeduction({
    jurisdiction,
    filingStatus,
    deductionType,
    itemizedDeduction: annualizedItemizedDeductions,
    income: annualizedIncome,
    ordinaryIncome: annualizedOrdinaryIncome,
  });

  const obligationBasedOnAnnualizedIncome =
    CURRENT_YEAR_SAFE_HARBOR * taxBreakdown["Total Tax"];
  const obligationBasedOnPriorYear = priorYearSafeHarbor({
    priorYearAgi,
    priorYearTax,
    filingStatus,
  });

  const isCalifornia = jurisdiction === JurisdictionEnum.CALIFORNIA.name;
  const caSafeHarborThreshold = californiaSafeHarborThreshold(filingStatus);
  const caPriorYearDisallowed =
    isCalifornia && annualizedIncome >= caSafeHarborThreshold;

  const obligations = [obligationBasedOnAnnualizedIncome];
  if (includePriorYearCalculation && !caPriorYearDisallowed) {
    obligations.push(obligationBasedOnPriorYear);
  }
  const annualizedObligation = Math.min(...obligations);

  const cumulativeDue = isCalifornia
    ? CALIFORNIA_CUMULATIVE_DUE
    : FEDERAL_CUMULATIVE_DUE;
  const obligationDuringTimePeriod =
    annualizedObligation * cumulativeDue[timePeriod];

  return {
    annualizedIncome,
    taxBreakdown,
    deduction,
    obligationBasedOnAnnualizedIncome,
    obligationBasedOnPriorYear,
    caSafeHarborThreshold,
    caPriorYearDisallowed,
    annualizedObligation,
    obligationDuringTimePeriod,
    taxesOwed: obligationDuringTimePeriod - withholding,
    annualizedEffectiveTaxRate:
      annualizedIncome > 0 ? taxBreakdown["Total Tax"] / annualizedIncome : 0,
  };
}
