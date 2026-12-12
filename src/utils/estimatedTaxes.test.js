import { calculateTax } from "../taxFunctions";
import {
  calculateEstimatedTaxes,
  californiaSafeHarborThreshold,
  priorYearSafeHarbor,
} from "./estimatedTaxes";

const base = {
  jurisdiction: "federal",
  filingStatus: "single",
  timePeriod: 3,
  ordinaryIncome: 200000,
  shortTermCapitalGains: 0,
  longTermCapitalGains: 0,
  deductionType: "standard",
  itemizedDeductions: 0,
  taxCreditsAnnual: 0,
  includePriorYearCalculation: false,
  priorYearAgi: 0,
  priorYearTax: 0,
  withholding: 0,
};

describe("priorYearSafeHarbor", () => {
  test("is 100% of prior tax at or below $150k AGI, 110% above", () => {
    const args = { priorYearTax: 10000, filingStatus: "single" };
    expect(priorYearSafeHarbor({ ...args, priorYearAgi: 150000 })).toBe(10000);
    expect(priorYearSafeHarbor({ ...args, priorYearAgi: 150001 })).toBeCloseTo(
      11000,
    );
  });

  test("uses a $75k threshold for married filing separately", () => {
    expect(
      priorYearSafeHarbor({
        priorYearTax: 10000,
        priorYearAgi: 80000,
        filingStatus: "married-filing-separately",
      }),
    ).toBeCloseTo(11000);
  });
});

test("californiaSafeHarborThreshold", () => {
  expect(californiaSafeHarborThreshold("single")).toBe(1000000);
  expect(californiaSafeHarborThreshold("married-filing-separately")).toBe(
    500000,
  );
});

describe("calculateEstimatedTaxes", () => {
  test("full-year obligation is 90% of current-year tax", () => {
    const r = calculateEstimatedTaxes(base);
    const tax = calculateTax({
      jurisdiction: "federal",
      filingStatus: "single",
      ordinaryIncome: 200000,
      deductionType: "standard",
      itemizedDeduction: 0,
      taxCredits: 0,
    });
    expect(r.annualizedIncome).toBe(200000);
    expect(r.taxBreakdown).toEqual(tax);
    expect(r.obligationBasedOnAnnualizedIncome).toBeCloseTo(
      0.9 * tax["Total Tax"],
    );
    expect(r.obligationDuringTimePeriod).toBeCloseTo(r.annualizedObligation);
    expect(r.annualizedEffectiveTaxRate).toBeCloseTo(tax["Total Tax"] / 200000);
  });

  test("annualizes first-period income by 4x and owes 25% of it", () => {
    const q1 = calculateEstimatedTaxes({
      ...base,
      timePeriod: 0,
      ordinaryIncome: 50000,
    });
    const full = calculateEstimatedTaxes(base);
    expect(q1.annualizedIncome).toBe(200000);
    expect(q1.annualizedObligation).toBeCloseTo(full.annualizedObligation);
    expect(q1.obligationDuringTimePeriod).toBeCloseTo(
      full.annualizedObligation * 0.25,
    );
  });

  test("caps net capital losses at $3,000", () => {
    const r = calculateEstimatedTaxes({
      ...base,
      shortTermCapitalGains: -20000,
      longTermCapitalGains: -5000,
    });
    expect(r.annualizedIncome).toBe(197000);
  });

  test("caps net capital losses at $1,500 for married filing separately", () => {
    const r = calculateEstimatedTaxes({
      ...base,
      filingStatus: "married-filing-separately",
      shortTermCapitalGains: -20000,
    });
    expect(r.annualizedIncome).toBe(198500);
  });

  test("prior-year safe harbor applies when it is lower", () => {
    const r = calculateEstimatedTaxes({
      ...base,
      includePriorYearCalculation: true,
      priorYearAgi: 100000,
      priorYearTax: 1000,
    });
    expect(r.annualizedObligation).toBe(1000);
  });

  test("subtracts withholding from the amount owed", () => {
    const r = calculateEstimatedTaxes({ ...base, withholding: 5000 });
    expect(r.taxesOwed).toBeCloseTo(r.obligationDuringTimePeriod - 5000);
  });

  test("California front-loads payments (30% / 70% / 70% / 100%)", () => {
    const args = { ...base, jurisdiction: "california", ordinaryIncome: 10000 };
    const full = calculateEstimatedTaxes({ ...args, timePeriod: 3 });
    const q = [0, 1, 2].map((timePeriod) =>
      calculateEstimatedTaxes({
        ...args,
        timePeriod,
        // Keep annualized income constant across periods.
        ordinaryIncome: 10000 / [4, 2.4, 1.5][timePeriod],
      }),
    );
    expect(q[0].obligationDuringTimePeriod).toBeCloseTo(
      full.annualizedObligation * 0.3,
    );
    expect(q[1].obligationDuringTimePeriod).toBeCloseTo(
      full.annualizedObligation * 0.7,
    );
    expect(q[2].obligationDuringTimePeriod).toBeCloseTo(
      full.annualizedObligation * 0.7,
    );
  });

  test("California disallows the prior-year safe harbor at $1M+", () => {
    const r = calculateEstimatedTaxes({
      ...base,
      jurisdiction: "california",
      ordinaryIncome: 1000000,
      includePriorYearCalculation: true,
      priorYearAgi: 100000,
      priorYearTax: 1,
    });
    expect(r.caPriorYearDisallowed).toBe(true);
    expect(r.annualizedObligation).toBe(r.obligationBasedOnAnnualizedIncome);
  });

  test("zero income has a zero effective rate", () => {
    const r = calculateEstimatedTaxes({ ...base, ordinaryIncome: 0 });
    expect(r.annualizedEffectiveTaxRate).toBe(0);
  });
});
