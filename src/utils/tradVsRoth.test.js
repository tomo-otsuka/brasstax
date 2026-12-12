import {
  calculateMarginalRate,
  compareTradVsRoth,
  rothValueAtYear,
  traditionalValueAtYear,
} from "./tradVsRoth";

const base = {
  taxInputMode: "rate",
  currentIncome: 100000,
  retirementIncome: 60000,
  filingStatus: "single",
  customCurrentRate: 24,
  customFutureRate: 22,
  investmentAmount: 10000,
  annualReturn: 7,
  yearsToGrow: 20,
  capitalGainsRate: 15,
};

describe("calculateMarginalRate", () => {
  test("matches the federal bracket for a single filer", () => {
    // $100k - $16,100 standard deduction lands in the 22% bracket.
    expect(calculateMarginalRate(100000, "single")).toBeCloseTo(0.22);
    // Below the standard deduction there is no income tax.
    expect(calculateMarginalRate(5000, "single")).toBeCloseTo(0);
  });
});

describe("compareTradVsRoth", () => {
  test("uses custom rates in rate mode, clamped to valid ranges", () => {
    const r = compareTradVsRoth({
      ...base,
      customCurrentRate: 150,
      customFutureRate: -5,
    });
    expect(r.currentMarginalRate).toBe(0.99);
    expect(r.futureRate).toBe(0);
  });

  test("derives rates from income in income mode", () => {
    const r = compareTradVsRoth({ ...base, taxInputMode: "income" });
    expect(r.currentMarginalRate).toBeCloseTo(0.22);
    // $60k retirement income - $16,100 deduction is in the 12% bracket.
    expect(r.futureRate).toBeCloseTo(0.12);
  });

  test("computes both strategies' future values", () => {
    const r = compareTradVsRoth(base);
    const growth = 1.07 ** 20;
    expect(r.rothFutureNet).toBeCloseTo(10000 * growth);
    expect(r.brokeragePrincipal).toBeCloseTo(2400);
    expect(r.tradNet).toBeCloseTo(10000 * growth * 0.78);
    const brokerageGross = 2400 * growth;
    expect(r.brokerageNet).toBeCloseTo(
      brokerageGross - (brokerageGross - 2400) * 0.15,
    );
    expect(r.tradFutureNet).toBeCloseTo(r.tradNet + r.brokerageNet);
    expect(r.difference).toBeCloseTo(
      Math.abs(r.tradFutureNet - r.rothFutureNet),
    );
  });

  test("equal rates and no capital gains tax make the strategies equal", () => {
    const r = compareTradVsRoth({
      ...base,
      customCurrentRate: 0,
      customFutureRate: 0,
    });
    expect(r.higherValueStrategy).toBe("Equal");
  });

  test("picks Roth when future rates are higher, Traditional when lower", () => {
    expect(
      compareTradVsRoth({
        ...base,
        customCurrentRate: 12,
        customFutureRate: 32,
      }).higherValueStrategy,
    ).toBe("Roth");
    expect(
      compareTradVsRoth({
        ...base,
        customCurrentRate: 32,
        customFutureRate: 12,
      }).higherValueStrategy,
    ).toBe("Traditional");
  });

  test("never taxes brokerage losses below zero tax", () => {
    const r = compareTradVsRoth({ ...base, annualReturn: -10 });
    const brokerageGross = 2400 * 0.9 ** 20;
    expect(r.brokerageNet).toBeCloseTo(brokerageGross);
  });
});

describe("year-by-year values", () => {
  test("year 0 returns the principal", () => {
    expect(
      rothValueAtYear({ investmentAmount: 5000, annualReturn: 7, years: 0 }),
    ).toBe(5000);
    const t = traditionalValueAtYear({
      investmentAmount: 5000,
      annualReturn: 7,
      years: 0,
      futureRate: 0.2,
      brokeragePrincipal: 1000,
      capitalGainsRate: 15,
    });
    expect(t.tradNet).toBeCloseTo(4000);
    expect(t.brokerageNet).toBeCloseTo(1000);
  });

  test("final chart point matches the summary result", () => {
    const r = compareTradVsRoth(base);
    const t = traditionalValueAtYear({
      investmentAmount: base.investmentAmount,
      annualReturn: base.annualReturn,
      years: base.yearsToGrow,
      futureRate: r.futureRate,
      brokeragePrincipal: r.brokeragePrincipal,
      capitalGainsRate: base.capitalGainsRate,
    });
    expect(t.total).toBe(r.tradFutureNet);
  });
});
