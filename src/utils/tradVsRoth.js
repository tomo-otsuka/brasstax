import {
  calculateFederalIncomeTax,
  calculateStateIncomeTax,
  calculateTax,
} from "../taxFunctions";
import { FilingStatusEnum, JurisdictionEnum, TAX_YEAR } from "../constants";
import { AGE_65_DEDUCTION } from "../data/federalTaxData";
import {
  AccountTypeEnum,
  CONTRIBUTION_LIMITS,
  ROTH_CATCH_UP_WAGES,
  ROTH_IRA_PHASEOUT,
  TRADITIONAL_IRA_PHASEOUT,
  TRADITIONAL_IRA_SPOUSE_PHASEOUT,
} from "../data/retirementAccountData";
import {
  STATES_EXEMPTING_RETIREMENT_INCOME,
  STATES_TAXING_CONTRIBUTIONS,
} from "../data/retirementStateData";

/** Withdrawals are assumed to be spread evenly over this many years. */
export const WITHDRAWAL_YEARS = 20;
/** Used only to work out the full (not inflation-adjusted) taxable gain. */
export const ASSUMED_INFLATION = 0.03;

// Tax rates are measured over at least this much income, so that a state
// credit ending at one exact income can't swamp the rate on a small amount.
const MIN_RATE_WINDOW = 1000;
const MAX_CURRENT_RATE = 0.99;
// Percent, for when tax rates are entered directly.
const DEFAULT_GAINS_RATE = 15;

const clampRate = (rate, max = 1) => Math.min(max, Math.max(0, rate));

/** Federal plus state income tax on wages. */
function workingTax({ taxYear, income, filingStatus, state }) {
  return (
    calculateFederalIncomeTax(income, filingStatus, taxYear) +
    (state
      ? calculateStateIncomeTax({
          taxYear,
          jurisdiction: state,
          filingStatus,
          ordinaryIncome: income,
        })
      : 0)
  );
}

/**
 * Federal plus state tax on taxable retirement income and long-term gains, with
 * the larger federal standard deduction from age 65.
 */
function retirementTax({ taxYear, income, gains = 0, filingStatus, state }) {
  const federal = calculateTax({
    taxYear,
    jurisdiction: JurisdictionEnum.FEDERAL.name,
    filingStatus,
    ordinaryIncome: income,
    longTermCapitalGains: gains,
    // Both spouses on a joint return. The separate $6,000 senior deduction ends
    // after 2028, so it is left out of retirement estimates.
    additionalDeduction:
      AGE_65_DEDUCTION[taxYear][filingStatus] *
      (filingStatus === FilingStatusEnum.MARRIED_FILING_JOINTLY.name ? 2 : 1),
  });
  const stateTax = state
    ? calculateTax({
        taxYear,
        jurisdiction: state,
        filingStatus,
        ordinaryIncome: STATES_EXEMPTING_RETIREMENT_INCOME.has(state)
          ? 0
          : income,
        longTermCapitalGains: gains,
      })["Total Tax"]
    : 0;
  return (
    federal["Federal Income Tax"] +
    federal["LTCG Tax"] +
    federal["NIIT"] +
    stateTax
  );
}

/**
 * Share of a pre-tax `contribution` saved in tax this year. The deduction comes
 * off the top of `income`, so it can span more than one bracket.
 */
export function contributionTaxRate({
  taxYear = TAX_YEAR,
  income,
  contribution,
  filingStatus,
  state = null,
}) {
  const amount = Math.max(contribution, MIN_RATE_WINDOW);
  const reducedIncome = Math.max(0, income - amount);
  const saved = (taxState) =>
    workingTax({ taxYear, income, filingStatus, state: taxState }) -
    workingTax({
      taxYear,
      income: reducedIncome,
      filingStatus,
      state: taxState,
    });
  const taxState = STATES_TAXING_CONTRIBUTIONS.has(state) ? null : state;
  return clampRate(saved(taxState) / amount, MAX_CURRENT_RATE);
}

/** Tax rate on `withdrawal` a year on top of other retirement `income`. */
export function withdrawalTaxRate({
  taxYear = TAX_YEAR,
  income,
  withdrawal,
  filingStatus,
  state = null,
}) {
  const amount = Math.max(withdrawal, MIN_RATE_WINDOW);
  const taxAt = (total) =>
    retirementTax({ taxYear, income: total, filingStatus, state });
  return clampRate((taxAt(income + amount) - taxAt(income)) / amount);
}

/** Tax rate on `gains` a year of long-term gains on top of `income`. */
export function gainsTaxRate({
  taxYear = TAX_YEAR,
  income,
  gains,
  filingStatus,
  state = null,
}) {
  const amount = Math.max(gains, MIN_RATE_WINDOW);
  const taxOn = (longTermGains) =>
    retirementTax({
      taxYear,
      income,
      gains: longTermGains,
      filingStatus,
      state,
    });
  return clampRate((taxOn(amount) - taxOn(0)) / amount);
}

const growthFactor = (annualReturn, years) =>
  Math.pow(1 + annualReturn / 100, years);

/**
 * Taxable gain in today's dollars. `annualReturn` is after inflation, but tax is
 * due on the full gain, so the original cost is worth less in today's dollars.
 */
function taxableGain(principal, annualReturn, years) {
  const cost = principal / Math.pow(1 + ASSUMED_INFLATION, years);
  return Math.max(0, principal * growthFactor(annualReturn, years) - cost);
}

/**
 * Value after `years` of growth of the Traditional strategy: the pre-tax
 * account (taxed at `futureRate` on withdrawal) plus any up-front tax savings
 * invested in a taxable brokerage account (gains taxed at `capitalGainsRate`
 * percent).
 */
export function traditionalValueAtYear({
  contribution,
  annualReturn,
  years,
  futureRate,
  brokeragePrincipal,
  capitalGainsRate,
}) {
  const growth = growthFactor(annualReturn, years);
  const tradNet = contribution * growth * (1 - futureRate);
  const brokerageNet =
    brokeragePrincipal * growth -
    taxableGain(brokeragePrincipal, annualReturn, years) *
      (capitalGainsRate / 100);
  return { tradNet, brokerageNet, total: tradNet + brokerageNet };
}

/** Value of the Roth strategy (tax-free growth) after `years`. */
export function rothValueAtYear({ investmentAmount, annualReturn, years }) {
  return investmentAmount * growthFactor(annualReturn, years);
}

/**
 * Largest pre-tax contribution that costs `takeHomeCost` of take-home pay, by
 * bisection. `rateFor(contribution)` is the share of it saved in tax.
 */
function grossUp(takeHomeCost, rateFor) {
  const costOf = (contribution) => contribution * (1 - rateFor(contribution));
  let low = takeHomeCost;
  let high = takeHomeCost / (1 - MAX_CURRENT_RATE);
  for (let i = 0; i < 60; i++) {
    const middle = (low + high) / 2;
    if (costOf(middle) > takeHomeCost) high = middle;
    else low = middle;
  }
  return low;
}

/**
 * Compare a Traditional with a Roth account at the same cost in take-home pay.
 *
 * The Roth saver puts in `investmentAmount`. A Traditional saver who is
 * `atContributionLimit` puts in the same and invests the tax savings in a
 * taxable brokerage account. Otherwise the savings go into the Traditional
 * account too.
 *
 * Rates come either from federal and state brackets (taxInputMode "income") or
 * from custom percentages (taxInputMode "rate"). `capitalGainsRate` is a
 * percentage, or null to work it out from retirement income.
 */
export function compareTradVsRoth({
  taxYear = TAX_YEAR,
  taxInputMode,
  currentIncome,
  retirementIncome,
  filingStatus,
  currentState = null,
  retirementState = null,
  customCurrentRate,
  customFutureRate,
  investmentAmount,
  atContributionLimit = true,
  annualReturn,
  yearsToGrow,
  capitalGainsRate = null,
}) {
  const usesRates = taxInputMode === "rate";
  const currentRateFor = (contribution) =>
    usesRates
      ? clampRate(customCurrentRate / 100, MAX_CURRENT_RATE)
      : contributionTaxRate({
          taxYear,
          income: currentIncome,
          contribution,
          filingStatus,
          state: currentState,
        });

  const traditionalContribution = atContributionLimit
    ? investmentAmount
    : grossUp(investmentAmount, currentRateFor);
  const currentRate = currentRateFor(traditionalContribution);
  const taxSavings = traditionalContribution * currentRate;
  const brokeragePrincipal = atContributionLimit ? taxSavings : 0;

  const growth = growthFactor(annualReturn, yearsToGrow);
  const withdrawal = (traditionalContribution * growth) / WITHDRAWAL_YEARS;
  const futureRate = usesRates
    ? clampRate(customFutureRate / 100)
    : withdrawalTaxRate({
        taxYear,
        income: retirementIncome,
        withdrawal,
        filingStatus,
        state: retirementState,
      });

  // Rounded to a tenth of a percent, the precision the page shows.
  const estimatedGainsRate = usesRates
    ? DEFAULT_GAINS_RATE
    : Math.round(
        1000 *
          gainsTaxRate({
            taxYear,
            income: retirementIncome + withdrawal,
            gains:
              taxableGain(brokeragePrincipal, annualReturn, yearsToGrow) /
              WITHDRAWAL_YEARS,
            filingStatus,
            state: retirementState,
          }),
      ) / 10;
  const gainsRate = capitalGainsRate ?? estimatedGainsRate;

  const { tradNet, brokerageNet, total } = traditionalValueAtYear({
    contribution: traditionalContribution,
    annualReturn,
    years: yearsToGrow,
    futureRate,
    brokeragePrincipal,
    capitalGainsRate: gainsRate,
  });
  const rothFutureNet = rothValueAtYear({
    investmentAmount,
    annualReturn,
    years: yearsToGrow,
  });

  const difference = Math.abs(total - rothFutureNet);
  let higherValueStrategy = "Roth";
  if (difference < 1) higherValueStrategy = "Equal";
  else if (total > rothFutureNet) higherValueStrategy = "Traditional";

  return {
    currentRate,
    futureRate,
    capitalGainsRate: gainsRate,
    traditionalContribution,
    taxSavings,
    brokeragePrincipal,
    tradNet,
    brokerageNet,
    tradFutureNet: total,
    rothFutureNet,
    difference,
    higherValueStrategy,
  };
}

const phaseStatus = (income, [start, end]) => {
  if (income >= end) return "none";
  return income > start ? "reduced" : "full";
};

/**
 * Rules that may stop someone from making these contributions, treating
 * `income` as the adjusted gross income the IRS limits use (null if unknown).
 *
 * `limit` is "over", "age" (allowed only from age 50) or null, for the larger of
 * the two contributions. `mustBeRoth` is true when the amount over the base limit
 * may only go into a Roth account at this income. `roth`, `deduction` (with a plan at work) and
 * `spouseDeduction` (only a spouse has one) are "full", "reduced" or "none".
 */
export function checkEligibility({
  taxYear = TAX_YEAR,
  accountType,
  filingStatus,
  income,
  rothContribution,
  traditionalContribution,
}) {
  const { base, most } = CONTRIBUTION_LIMITS[taxYear][accountType];
  // Whole dollars, so that float noise can't push an amount over.
  const largest = Math.round(
    Math.max(rothContribution, traditionalContribution),
  );
  let limit = null;
  if (largest > most) limit = "over";
  else if (largest > base) limit = "age";

  const mustBeRoth =
    accountType === AccountTypeEnum.WORKPLACE.name &&
    limit === "age" &&
    (income === null || income > ROTH_CATCH_UP_WAGES[taxYear]);

  const hasIncomeLimits =
    accountType === AccountTypeEnum.IRA.name && income !== null;
  if (!hasIncomeLimits) {
    return {
      limit,
      mustBeRoth,
      roth: "full",
      deduction: "full",
      spouseDeduction: "full",
    };
  }
  return {
    limit,
    mustBeRoth,
    roth: phaseStatus(income, ROTH_IRA_PHASEOUT[taxYear][filingStatus]),
    deduction: phaseStatus(
      income,
      TRADITIONAL_IRA_PHASEOUT[taxYear][filingStatus],
    ),
    spouseDeduction:
      filingStatus === FilingStatusEnum.MARRIED_FILING_JOINTLY.name
        ? phaseStatus(income, TRADITIONAL_IRA_SPOUSE_PHASEOUT[taxYear])
        : "full",
  };
}
