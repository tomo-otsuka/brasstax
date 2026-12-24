import {
  calculateQbiDeduction,
  calculateSelfEmploymentTax,
} from "./selfEmployment";

describe("calculateSelfEmploymentTax", () => {
  test("is 15.3% of 92.35% of profit, up to the Social Security limit", () => {
    expect(calculateSelfEmploymentTax(40000)).toBeCloseTo(5651.82);
    expect(calculateSelfEmploymentTax(300000)).toBeCloseTo(
      184500 * 0.124 + 277050 * 0.029,
    );
  });

  test("is zero when net earnings are under $400", () => {
    expect(calculateSelfEmploymentTax(430)).toBe(0);
    expect(calculateSelfEmploymentTax(440)).toBeGreaterThan(0);
  });
});

describe("calculateQbiDeduction", () => {
  const args = { filingStatus: "single", businessIncome: 50000 };

  test("is 20% of business income or of taxable income without gains", () => {
    expect(calculateQbiDeduction({ ...args, taxableIncome: 100000 })).toBe(
      10000,
    );
    expect(
      calculateQbiDeduction({
        ...args,
        taxableIncome: 60000,
        longTermGains: 40000,
      }),
    ).toBe(4000);
  });

  test("shrinks to the minimum over the phase-out range", () => {
    const at = (taxableIncome) =>
      calculateQbiDeduction({ ...args, taxableIncome });
    expect(at(201750)).toBe(10000);
    expect(at(239250)).toBeCloseTo(5000);
    expect(at(276750)).toBe(400);
  });

  test("is at least the yearly minimum from $1,000 of business income", () => {
    const at = (businessIncome, taxYear, taxableIncome = 50000) =>
      calculateQbiDeduction({
        filingStatus: "single",
        taxYear,
        businessIncome,
        taxableIncome,
      });
    expect(at(999, 2026)).toBeCloseTo(199.8);
    expect(at(1000, 2026)).toBe(400);
    expect(at(1029, 2027)).toBeCloseTo(205.8);
    expect(at(1030, 2027)).toBe(415);
    expect(at(1500, 2026, 100)).toBe(100);
    expect(at(1500, 2026, 0)).toBe(0);
  });
});
