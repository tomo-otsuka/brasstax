import {
  checkEligibility,
  compareTradVsRoth,
  contributionTaxRate,
  gainsTaxRate,
  rothValueAtYear,
  traditionalValueAtYear,
  withdrawalTaxRate,
} from "./tradVsRoth";
import { STATE_VALUES } from "../constants";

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

describe("contributionTaxRate", () => {
  const rate = (income, contribution, state) =>
    contributionTaxRate({
      income,
      contribution,
      filingStatus: "single",
      state,
    });

  test("takes the contribution off the top of income, across brackets", () => {
    expect(rate(100000, 7500)).toBeCloseTo(0.22);
    // $67,000 - $16,100 = $50,900: $500 at 22%, then $7,000 at 12%.
    expect(rate(67000, 7500) * 7500).toBeCloseTo(950);
  });

  test("never saves more than the tax owed", () => {
    // $20,000 - $16,100 = $3,900 taxed at 10%.
    expect(rate(20000, 7500) * 7500).toBeCloseTo(390);
    expect(rate(5000, 7500)).toBe(0);
  });

  test("adds state tax, except where contributions are taxed", () => {
    expect(rate(100000, 7500, "california")).toBeCloseTo(0.22 + 0.093);
    expect(rate(100000, 7500, "texas")).toBeCloseTo(0.22);
    expect(rate(100000, 7500, "pennsylvania")).toBeCloseTo(0.22);
  });
});

describe("withdrawalTaxRate", () => {
  const rate = (income, withdrawal, state) =>
    withdrawalTaxRate({ income, withdrawal, filingStatus: "single", state });

  test("stacks withdrawals on other income, across brackets", () => {
    expect(rate(60000, 1500)).toBeCloseTo(0.12);
    // The 22% bracket starts at $50,400 + $16,100 + $2,050 (from age 65).
    expect(rate(68050, 2000)).toBeCloseTo((500 * 0.12 + 1500 * 0.22) / 2000);
  });

  test("uses the larger standard deduction from age 65", () => {
    expect(rate(17150, 1000)).toBe(0);
    expect(
      withdrawalTaxRate({
        income: 34500,
        withdrawal: 1000,
        filingStatus: "married-filing-jointly",
      }),
    ).toBe(0);
  });

  test("adds state tax, except where retirement income is exempt", () => {
    expect(rate(60000, 1500, "california")).toBeGreaterThan(0.15);
    ["illinois", "iowa", "mississippi", "pennsylvania"].forEach((state) =>
      expect(rate(60000, 1500, state)).toBeCloseTo(0.12),
    );
  });

  test("stays a valid rate for every state and income", () => {
    STATE_VALUES.forEach((state) => {
      for (let income = 0; income <= 300000; income += 2500) {
        const value = rate(income, 10, state);
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThan(0.75);
      }
    });
  });
});

describe("gainsTaxRate", () => {
  const rate = (income, state) =>
    gainsTaxRate({ income, gains: 1000, filingStatus: "single", state });

  test("follows the federal long-term gains brackets", () => {
    expect(rate(60000)).toBe(0);
    expect(rate(100000)).toBeCloseTo(0.15);
    expect(rate(250000)).toBeCloseTo(0.188);
  });

  test("adds state tax on gains", () => {
    expect(rate(60000, "pennsylvania")).toBeCloseTo(0.0307);
  });
});

describe("compareTradVsRoth", () => {
  test("uses custom rates in rate mode, clamped to valid ranges", () => {
    const r = compareTradVsRoth({
      ...base,
      customCurrentRate: 150,
      customFutureRate: -5,
    });
    expect(r.currentRate).toBe(0.99);
    expect(r.futureRate).toBe(0);
  });

  test("derives rates from income in income mode", () => {
    const r = compareTradVsRoth({ ...base, taxInputMode: "income" });
    expect(r.currentRate).toBeCloseTo(0.22);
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
      brokerageGross - (brokerageGross - 2400 / 1.03 ** 20) * 0.15,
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

  test("equal rates tie when savings go in the Traditional account", () => {
    const r = compareTradVsRoth({
      ...base,
      customFutureRate: 24,
      atContributionLimit: false,
    });
    expect(r.traditionalContribution).toBeCloseTo(10000 / 0.76);
    expect(r.brokeragePrincipal).toBe(0);
    expect(r.higherValueStrategy).toBe("Equal");
  });

  test("the Traditional contribution costs the same take-home pay", () => {
    const r = compareTradVsRoth({
      ...base,
      taxInputMode: "income",
      currentIncome: 67000,
      currentState: "california",
      atContributionLimit: false,
    });
    expect(r.traditionalContribution - r.taxSavings).toBeCloseTo(10000);
    expect(r.taxSavings).toBeGreaterThan(0);
  });

  test("a contribution spanning a bracket edge counts only the tax really saved", () => {
    const r = compareTradVsRoth({
      ...base,
      taxInputMode: "income",
      currentIncome: 67000,
      investmentAmount: 7500,
    });
    expect(r.taxSavings).toBeCloseTo(950);
    expect(r.higherValueStrategy).toBe("Roth");
  });

  test("estimates the capital gains rate unless one is given", () => {
    const income = { ...base, taxInputMode: "income", capitalGainsRate: null };
    expect(compareTradVsRoth(income).capitalGainsRate).toBe(0);
    expect(
      compareTradVsRoth({ ...income, retirementIncome: 100000 })
        .capitalGainsRate,
    ).toBe(15);
    expect(
      compareTradVsRoth({ ...income, capitalGainsRate: 5 }).capitalGainsRate,
    ).toBe(5);
    expect(
      compareTradVsRoth({ ...base, capitalGainsRate: null }).capitalGainsRate,
    ).toBe(15);
  });

  test("moving to a state without income tax favors Traditional", () => {
    const stay = {
      ...base,
      taxInputMode: "income",
      currentState: "california",
      retirementState: "california",
    };
    const gap = (r) => r.tradFutureNet - r.rothFutureNet;
    expect(
      gap(compareTradVsRoth({ ...stay, retirementState: "texas" })),
    ).toBeGreaterThan(gap(compareTradVsRoth(stay)));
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

describe("checkEligibility", () => {
  const check = (overrides) =>
    checkEligibility({
      accountType: "ira",
      filingStatus: "single",
      income: 60000,
      rothContribution: 7500,
      traditionalContribution: 7500,
      ...overrides,
    });
  const allClear = {
    limit: null,
    mustBeRoth: false,
    roth: "full",
    deduction: "full",
    spouseDeduction: "full",
  };

  test("is clear at the limit with a modest income", () => {
    expect(check()).toEqual(allClear);
    expect(check({ traditionalContribution: 7500.0000001 })).toEqual(allClear);
  });

  test("compares the larger contribution with the limit", () => {
    expect(check({ traditionalContribution: 8600 }).limit).toBe("age");
    expect(check({ rothContribution: 8601 }).limit).toBe("over");
    const workplace = { accountType: "401k", rothContribution: 24500 };
    expect(check(workplace).limit).toBeNull();
    expect(check({ ...workplace, rothContribution: 35750 }).limit).toBe("age");
    expect(check({ ...workplace, rothContribution: 35751 }).limit).toBe("over");
  });

  test("phases out IRA tax breaks by income and filing status", () => {
    expect(check({ income: 81000 }).deduction).toBe("full");
    expect(check({ income: 90999 }).deduction).toBe("reduced");
    expect(check({ income: 91000 }).deduction).toBe("none");
    expect(check({ income: 160000 }).roth).toBe("reduced");
    expect(check({ income: 168000 }).roth).toBe("none");
    expect(
      check({ income: 245000, filingStatus: "married-filing-jointly" }),
    ).toEqual({
      limit: null,
      mustBeRoth: false,
      roth: "reduced",
      deduction: "none",
      spouseDeduction: "reduced",
    });
  });

  test("workplace extras must be Roth above last year's pay limit", () => {
    const mustBeRoth = (overrides) =>
      check({
        accountType: "401k",
        income: 150001,
        traditionalContribution: 30000,
        ...overrides,
      }).mustBeRoth;
    expect(mustBeRoth()).toBe(true);
    expect(mustBeRoth({ income: null })).toBe(true);
    expect(mustBeRoth({ income: 150000 })).toBe(false);
    expect(mustBeRoth({ taxYear: 2027 })).toBe(false);
    expect(mustBeRoth({ traditionalContribution: 24500 })).toBe(false);
    expect(
      mustBeRoth({ accountType: "ira", traditionalContribution: 8000 }),
    ).toBe(false);
  });

  test("skips income limits for workplace plans and unknown income", () => {
    expect(check({ accountType: "401k", income: 500000 })).toEqual(allClear);
    expect(check({ income: null })).toEqual(allClear);
  });
});

describe("year-by-year values", () => {
  test("year 0 returns the principal", () => {
    expect(
      rothValueAtYear({ investmentAmount: 5000, annualReturn: 7, years: 0 }),
    ).toBe(5000);
    const t = traditionalValueAtYear({
      contribution: 5000,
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
      contribution: base.investmentAmount,
      annualReturn: base.annualReturn,
      years: base.yearsToGrow,
      futureRate: r.futureRate,
      brokeragePrincipal: r.brokeragePrincipal,
      capitalGainsRate: base.capitalGainsRate,
    });
    expect(t.total).toBe(r.tradFutureNet);
  });
});
