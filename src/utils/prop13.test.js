import {
  CA_PROPERTY_TAX_RATE,
  REVENUE_NEUTRAL_RATE,
  calculateProp13Results,
} from "./prop13";

const run = (overrides) =>
  calculateProp13Results({
    purchasePrice: 100000,
    purchaseYear: 2016,
    currentValue: 500000,
    loopholeClosed: false,
    currentYear: 2026,
    ...overrides,
  });

describe("calculateProp13Results", () => {
  test("grows assessed value at the 2% cap", () => {
    const r = run();
    expect(r.yearsSincePurchase).toBe(10);
    expect(r.assessedValue).toBeCloseTo(100000 * 1.02 ** 10);
    expect(r.annualTax).toBeCloseTo(r.assessedValue * CA_PROPERTY_TAX_RATE);
    expect(r.annualFairTax).toBeCloseTo(500000 * REVENUE_NEUTRAL_RATE);
    expect(r.annualSubsidy).toBeCloseTo(r.annualFairTax - r.annualTax);
  });

  test("caps assessed value at market value when prices fall (Prop 8)", () => {
    const r = run({ currentValue: 80000 });
    expect(r.assessedValue).toBe(80000);
    r.timeSeriesData.assessedValues.forEach((av, i) => {
      expect(av).toBeLessThanOrEqual(r.timeSeriesData.marketValues[i] + 1e-6);
    });
  });

  test("builds a yearly time series whose last point matches the totals", () => {
    const { timeSeriesData: ts, totalPaid, totalFairTaxPaid } = run();
    expect(ts.labels).toEqual([
      2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026,
    ]);
    expect(ts.actualCumulative[0]).toBe(0);
    expect(ts.actualCumulative[ts.actualCumulative.length - 1]).toBe(totalPaid);
    expect(ts.fairTaxCumulative[ts.fairTaxCumulative.length - 1]).toBe(
      totalFairTaxPaid,
    );
    expect(ts.marketValues[ts.marketValues.length - 1]).toBeCloseTo(500000);
  });

  test("reassesses at market value when the loophole is closed", () => {
    expect(run({ loopholeClosed: true }).loopholeAnnualTax).toEqual({
      annualTax: 500000 * CA_PROPERTY_TAX_RATE,
      assessedValue: 500000,
      totalPaid: null,
    });
    const open = run();
    expect(open.loopholeAnnualTax.annualTax).toBe(open.annualTax);
  });

  test("handles a purchase this year", () => {
    const r = run({ purchaseYear: 2026 });
    expect(r.yearsSincePurchase).toBe(0);
    expect(r.totalPaid).toBe(0);
    expect(r.timeSeriesData.labels).toEqual([2026]);
  });
});
