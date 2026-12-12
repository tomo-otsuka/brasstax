import { calculateTax } from "../taxFunctions";
import { JurisdictionEnum } from "../constants";

const MARGINAL_RATE_DELTA = 100;

const federalIncomeTax = (income, filingStatus) =>
  calculateTax({
    jurisdiction: JurisdictionEnum.FEDERAL.name,
    filingStatus,
    ordinaryIncome: income,
  })["Federal Income Tax"];

/**
 * Federal marginal income tax rate at `income`, measured over the next $100.
 */
export function calculateMarginalRate(income, filingStatus) {
  return (
    (federalIncomeTax(income + MARGINAL_RATE_DELTA, filingStatus) -
      federalIncomeTax(income, filingStatus)) /
    MARGINAL_RATE_DELTA
  );
}

/**
 * Value after `years` of growth of the Traditional strategy: the pre-tax
 * account (taxed at `futureRate` on withdrawal) plus the up-front tax savings
 * invested in a taxable brokerage account (gains taxed at `capitalGainsRate`).
 */
export function traditionalValueAtYear({
  investmentAmount,
  annualReturn,
  years,
  futureRate,
  brokeragePrincipal,
  capitalGainsRate,
}) {
  const growth = Math.pow(1 + annualReturn / 100, years);
  const tradGross = investmentAmount * growth;
  const tradNet = tradGross - tradGross * futureRate;

  let brokerageNet = 0;
  if (brokeragePrincipal > 0) {
    const brokerageGross = brokeragePrincipal * growth;
    const gains = brokerageGross - brokeragePrincipal;
    brokerageNet =
      brokerageGross - Math.max(0, gains * (capitalGainsRate / 100));
  }
  return { tradNet, brokerageNet, total: tradNet + brokerageNet };
}

/** Value of the Roth strategy (tax-free growth) after `years`. */
export function rothValueAtYear({ investmentAmount, annualReturn, years }) {
  return investmentAmount * Math.pow(1 + annualReturn / 100, years);
}

/**
 * Compare putting `investmentAmount` into a Traditional vs a Roth account.
 *
 * Both strategies use the same gross income: the Traditional saver also
 * invests the up-front tax savings (investmentAmount * currentRate) in a
 * taxable brokerage account.
 *
 * Rates come either from the federal brackets (taxInputMode "income") or
 * from custom percentages (taxInputMode "rate").
 */
export function compareTradVsRoth({
  taxInputMode,
  currentIncome,
  retirementIncome,
  filingStatus,
  customCurrentRate,
  customFutureRate,
  investmentAmount,
  annualReturn,
  yearsToGrow,
  capitalGainsRate,
}) {
  let currentRate;
  let futureRate;
  if (taxInputMode === "rate") {
    currentRate = Math.min(0.99, Math.max(0, customCurrentRate / 100));
    futureRate = Math.min(1, Math.max(0, customFutureRate / 100));
  } else {
    currentRate = calculateMarginalRate(currentIncome, filingStatus);
    futureRate = calculateMarginalRate(retirementIncome, filingStatus);
  }

  const brokeragePrincipal = investmentAmount * currentRate;
  const { tradNet, brokerageNet, total } = traditionalValueAtYear({
    investmentAmount,
    annualReturn,
    years: yearsToGrow,
    futureRate,
    brokeragePrincipal,
    capitalGainsRate,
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
    currentMarginalRate: currentRate,
    futureRate,
    brokeragePrincipal,
    tradNet,
    brokerageNet,
    tradFutureNet: total,
    rothFutureNet,
    difference,
    higherValueStrategy,
  };
}
