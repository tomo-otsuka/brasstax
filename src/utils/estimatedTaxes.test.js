import { calculateTax } from "../taxFunctions";
import { JURISDICTION_VALUES, TAX_YEARS } from "../constants";
import { getEstimatedPaymentRules } from "../data/estimatedPaymentRules";
import {
  calculateEstimatedTaxes,
  nextPayment,
  priorYearSafeHarbor,
} from "./estimatedTaxes";

const base = {
  jurisdiction: "federal",
  filingStatus: "single",
  timePeriod: 3,
  deductionType: "standard",
};
const run = (inputs) => calculateEstimatedTaxes({ ...base, ...inputs });
const total = (result) => result.fullYear.taxBreakdown["Total Tax"];

describe("priorYearSafeHarbor", () => {
  const args = { priorYearTax: 10000, filingStatus: "single" };

  test("is 100% of prior tax at or below $150k AGI, 110% above", () => {
    expect(priorYearSafeHarbor({ ...args, priorYearAgi: 150000 })).toBe(10000);
    expect(priorYearSafeHarbor({ ...args, priorYearAgi: 150001 })).toBeCloseTo(
      11000,
    );
  });

  test("uses a $75k threshold for married filing separately", () => {
    expect(
      priorYearSafeHarbor({
        ...args,
        priorYearAgi: 80000,
        filingStatus: "married-filing-separately",
      }),
    ).toBeCloseTo(11000);
  });

  test("follows the state: always 110% in Maryland, never in Virginia", () => {
    expect(
      priorYearSafeHarbor({
        ...args,
        jurisdiction: "maryland",
        priorYearAgi: 50000,
      }),
    ).toBeCloseTo(11000);
    expect(
      priorYearSafeHarbor({
        ...args,
        jurisdiction: "virginia",
        priorYearAgi: 500000,
      }),
    ).toBe(10000);
  });
});

test.each([
  [new Date(2026, 1, 1), 2026, 0],
  [new Date(2026, 3, 15, 23), 2026, 0],
  [new Date(2026, 3, 16), 2026, 1],
  [new Date(2026, 11, 24), 2026, 3],
  [new Date(2027, 0, 15, 23), 2026, 3],
  [new Date(2027, 0, 16), 2027, 0],
  [new Date(2027, 5, 1), 2027, 1],
  [new Date(2028, 0, 18), 2027, 3],
  [new Date(2028, 5, 1), 2027, 3],
])("the next federal payment on %s", (date, taxYear, timePeriod) => {
  expect(nextPayment(date)).toEqual({ taxYear, timePeriod });
});

describe("payment rules", () => {
  test.each(
    TAX_YEARS.flatMap((year) => JURISDICTION_VALUES.map((j) => [year, j])),
  )("%d: %s has complete rules", (taxYear, jurisdiction) => {
    const rules = getEstimatedPaymentRules(jurisdiction, taxYear);
    expect(rules.dueDates[0]).toMatch(new RegExp(`^${taxYear}`));
    expect(rules.dueDates).toHaveLength(4);
    expect([...rules.dueDates].sort()).toEqual(rules.dueDates);
    rules.dueDates.forEach((date) => {
      const day = new Date(`${date}T12:00:00`).getDay();
      expect([0, 6]).not.toContain(day);
    });
    expect(rules.cumulativeDue[3]).toBe(1);
  });

  test("requires each state's share of this year's tax", () => {
    const share = (jurisdiction) => {
      const r = run({ jurisdiction, wages: 200000 });
      return r.requiredForYear / total(r);
    };
    expect(share("new-york")).toBeCloseTo(0.9);
    expect(share("massachusetts")).toBeCloseTo(0.8);
    expect(share("georgia")).toBeCloseTo(0.7);
    expect(share("hawaii")).toBeCloseTo(0.6);
  });

  test("requires nothing in states without payments during the year", () => {
    const reason = (inputs) => {
      const r = run(inputs);
      expect(r.requiredForYear).toBe(0);
      return r.notRequired;
    };
    expect(reason({ jurisdiction: "texas", wages: 1e6 })).toBe("noTax");
    expect(reason({ jurisdiction: "utah", wages: 1e6 })).toBe("voluntary");
    expect(
      reason({ jurisdiction: "washington", longTermCapitalGains: 1e6 }),
    ).toBe("gainsOnly");
    expect(reason({ jurisdiction: "arizona", wages: 75000 })).toBe("lowIncome");
    expect(run({ jurisdiction: "arizona", wages: 75001 }).notRequired).toBe(
      null,
    );
  });

  test("requires nothing when the year's tax is under the limit", () => {
    // $9,000 taxable at 10% is $900; $10,000 is exactly $1,000.
    expect(run({ wages: 25100 }).notRequired).toBe("smallBalance");
    expect(run({ wages: 26100 }).notRequired).toBe(null);
  });
});

describe("federal tax", () => {
  test("leaves payroll tax on wages out", () => {
    const r = run({ wages: 100000 });
    expect(total(r)).toBeCloseTo(13170);
    expect(r.requiredForYear).toBeCloseTo(11853);
  });

  test("adds self-employment tax, with its deductions", () => {
    const r = run({ selfEmploymentIncome: 100000 });
    // 100,000 x 92.35% x 15.3%
    expect(r.fullYear.taxBreakdown["Self-Employment Tax"]).toBeCloseTo(
      14129.55,
    );
    expect(r.fullYear.halfDeduction).toBeCloseTo(7064.775);
    // 20% of taxable income: 100,000 - 7,064.78 - 16,100
    expect(r.fullYear.qbiDeduction).toBeCloseTo(15367.05, 1);
    // 5,800 + 22% x (61,468.18 - 50,400)
    expect(r.fullYear.taxBreakdown["Federal Income Tax"]).toBeCloseTo(8235, 0);
  });

  test("wages use up the Social Security limit only for the same person", () => {
    const seTax = (inputs) =>
      run({ selfEmploymentIncome: 50000, wages: 184500, ...inputs }).fullYear
        .taxBreakdown["Self-Employment Tax"];
    const medicareOnly = 50000 * 0.9235 * 0.029;
    const joint = { filingStatus: "married-filing-jointly" };
    expect(seTax()).toBeCloseTo(medicareOnly);
    expect(seTax({ ...joint, sameEarner: true })).toBeCloseTo(medicareOnly);
    expect(seTax(joint)).toBeCloseTo(50000 * 0.9235 * 0.153);
  });

  test("charges NIIT on investment income and not on pensions", () => {
    const niit = (inputs) => run(inputs).fullYear.taxBreakdown.NIIT;
    expect(niit({ wages: 200000, investmentIncome: 10000 })).toBeCloseTo(380);
    expect(niit({ wages: 200000, otherIncome: 10000 })).toBe(0);
    expect(
      niit({
        wages: 200000,
        investmentIncome: 10000,
        longTermCapitalGains: -8000,
      }),
    ).toBeCloseTo(0.038 * 7000);
  });

  test("charges Additional Medicare Tax on wages and self-employment only", () => {
    const tax = (inputs) =>
      run(inputs).fullYear.taxBreakdown["Additional Medicare Tax"];
    expect(tax({ wages: 210000 })).toBeCloseTo(90);
    expect(tax({ wages: 200000, otherIncome: 50000 })).toBe(0);
    expect(tax({ wages: 200000, selfEmploymentIncome: 10000 })).toBeCloseTo(
      0.009 * 9235,
    );
  });

  test("credits can't reduce self-employment tax", () => {
    const r = run({ selfEmploymentIncome: 40000, taxCreditsAnnual: 50000 });
    expect(total(r)).toBeCloseTo(40000 * 0.9235 * 0.153);
  });
});

test("only some states deduct half of self-employment tax", () => {
  const income = (jurisdiction) =>
    run({ jurisdiction, selfEmploymentIncome: 100000 }).fullYear.adjustedIncome;
  expect(income("new-york")).toBeCloseTo(100000 - 7064.775);
  expect(income("new-jersey")).toBe(100000);
});

describe("calculateEstimatedTaxes", () => {
  test("annualizes first-period income by 4x and owes 25% of it", () => {
    const q1 = run({ timePeriod: 0, wages: 50000 });
    const full = run({ wages: 200000 });
    expect(q1.fullYear.income).toBe(200000);
    expect(q1.requiredForYear).toBeCloseTo(full.requiredForYear);
    expect(q1.requiredSoFar).toBeCloseTo(full.requiredForYear * 0.25);
  });

  test("caps net capital losses at $3,000, or $1,500 filing separately", () => {
    const losses = { shortTermCapitalGains: -20000, wages: 200000 };
    expect(run(losses).fullYear.income).toBe(197000);
    expect(
      run({ ...losses, filingStatus: "married-filing-separately" }).fullYear
        .income,
    ).toBe(198500);
  });

  test("a loss with no income is not negative income", () => {
    expect(run({ shortTermCapitalGains: -5000 }).fullYear.income).toBe(0);
  });

  test("expected income stops a one-time gain from being projected", () => {
    const inputs = {
      timePeriod: 0,
      wages: 25000,
      longTermCapitalGains: 100000,
    };
    const projected = run(inputs);
    const expected = run({ ...inputs, expectedIncome: 200000 });
    const year = calculateTax({
      ...base,
      ordinaryIncome: 100000,
      longTermCapitalGains: 100000,
    });
    expect(projected.fullYear.income).toBe(500000);
    expect(expected.basis).toBe("expected");
    expect(expected.fullYear.income).toBe(200000);
    expect(total(expected)).toBeCloseTo(
      year["Federal Income Tax"] + year["LTCG Tax"],
    );
    expect(expected.requiredSoFar).toBeCloseTo(total(expected) * 0.9 * 0.25);
  });

  test("a higher expected income doesn't raise the payment", () => {
    const inputs = { timePeriod: 0, wages: 25000 };
    const result = run({ ...inputs, expectedIncome: 500000 });
    expect(result.basis).toBe("annualized");
    expect(result.requiredSoFar).toBeCloseTo(run(inputs).requiredSoFar);
  });

  test("prior-year safe harbor applies when it is lower", () => {
    const r = run({
      wages: 200000,
      includePriorYearCalculation: true,
      priorYearAgi: 100000,
      priorYearTax: 1000,
    });
    expect(r.requiredForYear).toBe(1000);
    expect(r.basis).toBe("priorYear");
  });

  test("ignores last year's tax until it is filled in", () => {
    const inputs = { wages: 200000, includePriorYearCalculation: true };
    const without = run({ wages: 200000 }).requiredForYear;
    expect(run(inputs).requiredForYear).toBe(without);
    expect(run({ ...inputs, priorYearAgi: 90000 }).requiredForYear).toBe(
      without,
    );
    // An entered 0 means no tax last year.
    expect(
      run({ ...inputs, priorYearAgi: 90000, priorYearTax: 0 }).requiredForYear,
    ).toBe(0);
    // Virginia doesn't need last year's AGI.
    expect(
      run({ ...inputs, jurisdiction: "virginia", priorYearTax: 5000 })
        .requiredForYear,
    ).toBe(5000);
  });

  test("subtracts payments from the amount owed", () => {
    const r = run({ wages: 200000, withholding: 5000 });
    expect(r.taxesOwed).toBeCloseTo(r.requiredSoFar - 5000);
  });

  test("California front-loads payments (30% / 70% / 70% / 100%)", () => {
    const shares = [4, 2.4, 1.5, 1].map((factor, timePeriod) => {
      const r = run({
        jurisdiction: "california",
        timePeriod,
        wages: 200000 / factor,
      });
      return r.requiredSoFar / r.requiredForYear;
    });
    [0.3, 0.7, 0.7, 1].forEach((share, i) =>
      expect(shares[i]).toBeCloseTo(share),
    );
  });

  test("California disallows the prior-year safe harbor at $1M+", () => {
    const inputs = {
      jurisdiction: "california",
      includePriorYearCalculation: true,
      priorYearAgi: 100000,
      priorYearTax: 600,
    };
    const over = run({ ...inputs, wages: 1000000 });
    expect(over.isPriorYearDisallowed).toBe(true);
    expect(over.basis).toBe("annualized");
    expect(run({ ...inputs, wages: 999999 }).basis).toBe("priorYear");
    expect(
      run({
        ...inputs,
        wages: 500000,
        filingStatus: "married-filing-separately",
      }).isPriorYearDisallowed,
    ).toBe(true);
  });

  test("zero income has a zero average rate", () => {
    expect(run({}).averageTaxRate).toBe(0);
  });
});
