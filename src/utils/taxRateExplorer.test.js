import { calculateTax } from "../taxFunctions";
import {
  groupTaxes,
  nextDollarRates,
  roundRate,
  taxRateSeries,
} from "./taxRateExplorer";

const taxAtWages =
  (options = {}) =>
  (ordinaryIncome) =>
    calculateTax({
      jurisdiction: "federal",
      filingStatus: "single",
      ordinaryIncome,
      stateJurisdiction: "california",
      ...options,
    });

describe("groupTaxes", () => {
  test("puts every tax in one group, adding up to the total", () => {
    const breakdown = calculateTax({
      jurisdiction: "federal",
      filingStatus: "single",
      ordinaryIncome: 300000,
      longTermCapitalGains: 50000,
      stateJurisdiction: "new-york",
      city: { id: "new-york-city" },
    });
    const groups = groupTaxes(breakdown, "New York");
    expect(
      groups.map(({ label, taxes }) => [label, taxes.map(([name]) => name)]),
    ).toEqual([
      ["Federal income", ["Federal Income Tax", "LTCG Tax", "NIIT"]],
      [
        "Payroll",
        [
          "Additional Medicare Tax",
          "Medicare Tax",
          "Social Security Tax",
          "New York Payroll Tax",
        ],
      ],
      [
        "New York and city income",
        ["New York Income Tax", "New York City Tax"],
      ],
    ]);
    expect(groups.reduce((sum, { amount }) => sum + amount, 0)).toBeCloseTo(
      breakdown["Total Tax"],
    );
  });
});

describe("nextDollarRates", () => {
  test("gives each group's share of the next dollar of wages", () => {
    // 22% bracket; 6.2% + 1.45% + 1.3% payroll; California's 9.3% bracket
    expect(nextDollarRates(82000, taxAtWages())).toEqual([0.22, 0.09, 0.093]);
  });

  test("counts gains that the extra wages push into a higher rate", () => {
    const withGains = taxAtWages({ longTermCapitalGains: 5000 });
    // Each dollar pays 12% and moves a dollar of gains from 0% to 15%
    expect(nextDollarRates(63000, withGains)[0]).toBe(0.27);
    expect(nextDollarRates(63000, taxAtWages())[0]).toBe(0.12);
  });
});

test("roundRate rounds halves up despite float noise", () => {
  expect(roundRate(0.0765)).toBe(0.077);
  expect(roundRate(0.07649999999999)).toBe(0.077);
  expect(roundRate(0.0764)).toBe(0.076);
});

describe("taxRateSeries", () => {
  const flat = (income) => ({
    "Federal Income Tax": income * 0.1,
    "Total Tax": income * 0.1 + 100,
  });

  test.each([
    [0, 100000, 201],
    [82000, 164000, 165],
    [82345, 165000, 167],
    [1000000, 2000000, 201],
  ])("from %p of wages runs to %p", (ordinaryIncome, end, count) => {
    const { incomes, averageRates, groupRates } = taxRateSeries({
      ordinaryIncome,
      otherIncome: 0,
      taxAt: flat,
    });
    expect(incomes[0]).toBe(0);
    expect(incomes[incomes.length - 1]).toBe(end);
    expect(incomes).toHaveLength(count);
    expect(incomes).toContain(ordinaryIncome);
    expect(averageRates).toHaveLength(count);
    expect(groupRates).toHaveLength(3);
    groupRates[0].forEach((rate) => expect(rate).toBeCloseTo(0.1));
    expect(groupRates[0]).toHaveLength(count);
  });

  test("averages tax over wages plus other income, and is zero with none", () => {
    const rates = (otherIncome) =>
      taxRateSeries({ ordinaryIncome: 50000, otherIncome, taxAt: flat })
        .averageRates;
    expect(rates(0)[0]).toBe(0);
    expect(rates(1000)[0]).toBeCloseTo(0.1);
  });

  test("each rate covers the income up to the next point", () => {
    const { incomes, groupRates } = taxRateSeries({
      ordinaryIncome: 82000,
      otherIncome: 0,
      taxAt: taxAtWages({ stateJurisdiction: "texas" }),
    });
    // 16,100 deduction + 50,400 starts the 22% bracket at 66,500
    expect(groupRates[0][incomes.indexOf(66000)]).toBeCloseTo(0.17);
    expect(groupRates[0][incomes.indexOf(67000)]).toBeCloseTo(0.22);
  });
});
