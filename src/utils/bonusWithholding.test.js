import {
  analyzeBonus,
  bonusTaxByBracket,
  supplementalWithholding,
} from "./bonusWithholding";
import { FILING_STATUS_VALUES } from "../constants";

describe("supplementalWithholding", () => {
  test("withholds 22% up to $1M", () => {
    expect(supplementalWithholding(0)).toBe(0);
    expect(supplementalWithholding(10000)).toBeCloseTo(2200);
    expect(supplementalWithholding(1000000)).toBeCloseTo(220000);
  });

  test("withholds 37% on the portion above $1M", () => {
    expect(supplementalWithholding(1500000)).toBeCloseTo(
      220000 + 500000 * 0.37,
    );
  });
});

describe("analyzeBonus", () => {
  test("bonus fully inside the 22% bracket is withheld exactly", () => {
    // $75k - $16,100 deduction = $58,900 taxable; +$5k stays in 22%.
    const r = analyzeBonus({
      annualSalary: 75000,
      bonusAmount: 5000,
      filingStatus: "single",
    });
    expect(r.actualTaxOnBonus).toBeCloseTo(1100);
    expect(r.withheldOnBonus).toBeCloseTo(1100);
    expect(r.marginalRate).toBeCloseTo(22);
    expect(r.difference).toBeCloseTo(0);
  });

  test("low earners are over-withheld (refund)", () => {
    const r = analyzeBonus({
      annualSalary: 10000,
      bonusAmount: 5000,
      filingStatus: "single",
    });
    expect(r.actualTaxOnBonus).toBe(0);
    expect(r.difference).toBeCloseTo(1100);
  });

  test("high earners are under-withheld (owe)", () => {
    const r = analyzeBonus({
      annualSalary: 400000,
      bonusAmount: 50000,
      filingStatus: "single",
    });
    expect(r.marginalRate).toBeCloseTo(35);
    expect(r.difference).toBeLessThan(0);
  });

  test("clamps negative inputs and handles a zero bonus", () => {
    const r = analyzeBonus({
      annualSalary: -5,
      bonusAmount: -100,
      filingStatus: "single",
    });
    expect(r).toEqual({
      actualTaxOnBonus: 0,
      withheldOnBonus: 0,
      marginalRate: 0,
      difference: 0,
    });
  });
});

describe("bonusTaxByBracket", () => {
  test("splits a bonus that starts below the standard deduction", () => {
    expect(
      bonusTaxByBracket({
        annualSalary: 10000,
        bonusAmount: 10000,
        filingStatus: "single",
      }),
    ).toEqual([
      { rate: 0, amount: 6100, tax: 0 },
      { rate: 0.1, amount: 3900, tax: 390 },
    ]);
  });

  test.each(FILING_STATUS_VALUES)("adds up to the bonus tax for %s", (s) => {
    [0, 20000, 60000, 250000, 900000].forEach((annualSalary) => {
      const input = { annualSalary, bonusAmount: 700000, filingStatus: s };
      const parts = bonusTaxByBracket(input);
      const sum = (key) => parts.reduce((total, p) => total + p[key], 0);
      expect(sum("amount")).toBeCloseTo(700000);
      expect(sum("tax")).toBeCloseTo(analyzeBonus(input).actualTaxOnBonus);
    });
  });

  test("returns nothing for a zero bonus", () => {
    expect(
      bonusTaxByBracket({
        annualSalary: 50000,
        bonusAmount: 0,
        filingStatus: "single",
      }),
    ).toEqual([]);
  });
});
