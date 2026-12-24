import { calculateTax } from "../taxFunctions";
import { groupTaxes, roundRate, taxRateSeries } from "./taxRateExplorer";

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
      ["Federal income", ["Federal Income Tax"]],
      [
        "Payroll",
        [
          "Additional Medicare Tax",
          "Medicare Tax",
          "Social Security Tax",
          "New York Payroll Tax",
        ],
      ],
      ["Capital gains", ["LTCG Tax", "NIIT"]],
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

test("groupTaxes counts the alternative minimum tax as federal income tax", () => {
  const breakdown = calculateTax({
    jurisdiction: "federal",
    filingStatus: "single",
    ordinaryIncome: 250000,
    longTermCapitalGains: 500000,
  });
  const [federal] = groupTaxes(breakdown, "Texas");
  expect(federal.taxes.map(([name]) => name)).toEqual([
    "Federal Income Tax",
    "Alternative Minimum Tax",
  ]);
});

test("groupTaxes counts Washington's tax on gains as a gains tax", () => {
  const breakdown = calculateTax({
    jurisdiction: "federal",
    filingStatus: "single",
    ordinaryIncome: 0,
    longTermCapitalGains: 2000000,
    stateJurisdiction: "washington",
  });
  const [, , gains, state] = groupTaxes(breakdown, "Washington");
  expect(gains.taxes.map(([name]) => name)).toContain("Washington Income Tax");
  expect(state.amount).toBe(0);
});

describe("taxRateSeries nextRates", () => {
  const nextRates = (income, taxAt) =>
    taxRateSeries({ income, otherIncome: 0, taxAt }).nextRates;

  test("gives each group's share of the next dollar of wages", () => {
    // 22% bracket; 6.2% + 1.45% + 1.3% payroll; California's 9.3% bracket
    expect(nextRates(82000, taxAtWages())).toEqual([0.22, 0.09, 0, 0.093]);
  });

  test("counts gains that the extra wages push into a higher rate", () => {
    const withGains = taxAtWages({ longTermCapitalGains: 5000 });
    // Each dollar pays 12% and moves a dollar of gains from 0% to 15%
    const [federal, , gains] = nextRates(63000, withGains);
    expect([federal, gains]).toEqual([0.12, 0.15]);
  });

  test("gives each group's share of the next dollar of long-term gains", () => {
    const taxAtGains = (longTermCapitalGains) =>
      taxAtWages({ longTermCapitalGains })(82000);
    // Gains owe no payroll tax; California taxes them as income
    expect(nextRates(50000, taxAtGains)).toEqual([0, 0, 0.15, 0.093]);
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
  ])("from %p of income runs to %p", (income, end, count) => {
    const { incomes, averageRates, groupRates } = taxRateSeries({
      income,
      otherIncome: 0,
      taxAt: flat,
    });
    expect(incomes[0]).toBe(0);
    expect(incomes[incomes.length - 1]).toBe(end);
    expect(incomes).toHaveLength(count);
    expect(incomes).toContain(income);
    expect(averageRates).toHaveLength(count);
    expect(groupRates).toHaveLength(4);
    groupRates[0].forEach((rate) => expect(rate).toBeCloseTo(0.1));
    expect(groupRates[0]).toHaveLength(count);
  });

  test("averages tax over wages plus other income, and is zero with none", () => {
    const rates = (otherIncome) =>
      taxRateSeries({ income: 50000, otherIncome, taxAt: flat }).averageRates;
    expect(rates(0)[0]).toBe(0);
    expect(rates(1000)[0]).toBeCloseTo(0.1);
  });

  test("changes rate where the bracket starts", () => {
    const { incomes, groupRates } = taxRateSeries({
      income: 250000,
      otherIncome: 0,
      taxAt: taxAtWages({ stateJurisdiction: "texas" }),
    });
    const federal = groupRates[0].map(roundRate);
    // 16,100 deduction + 50,400 starts the 22% bracket at 66,500
    const start = incomes[federal.indexOf(0.22)];
    expect(Math.abs(start - 66500)).toBeLessThan(10);
    expect(federal[incomes.indexOf(65000)]).toBe(0.12);
    expect(federal[incomes.findIndex((income) => income > 66510)]).toBe(0.22);
  });

  test("lists one-time taxes apart from the rates", () => {
    const { groupRates, jumps, nextRates } = taxRateSeries({
      income: 60000,
      otherIncome: 0,
      // $300 is due in full above $60,000
      taxAt: (income) => {
        const tax = income * 0.1 + (income > 60000 ? 300 : 0);
        return { "Federal Income Tax": tax, "Total Tax": tax };
      },
    });
    groupRates[0].forEach((rate) => expect(rate).toBeCloseTo(0.1, 2));
    expect(nextRates[0]).toBe(0.1);
    expect(jumps).toHaveLength(1);
    expect(jumps[0].income).toBeCloseTo(60001, -1);
    expect(jumps[0].amount).toBeCloseTo(300);
    expect(jumps[0].rate).toBeCloseTo(0.1);
  });
});
