import {
  calculateClaimingScenarios,
  formatAge,
  FULL_RETIREMENT_AGES,
} from "./socialSecurity";

describe("calculateClaimingScenarios", () => {
  const base = { pia: 2000, fraMonths: 67 * 12, lifeExpectancy: 85 };

  test("computes monthly benefits for each claiming age", () => {
    const r = calculateClaimingScenarios(base);
    expect(r.benefit62).toBeCloseTo(1400); // 30% reduction at FRA 67
    expect(r.benefitFra).toBe(2000);
    expect(r.benefit70).toBeCloseTo(2480); // 3 years x 8% delayed credits
  });

  test.each([
    ["66-6", 0.725, 1.28],
    ["66-8", 0.71667, 1.26667],
    ["66-10", 0.70833, 1.25333],
  ])("uses SSA's factors for full retirement age %s", (key, early, late) => {
    const r = calculateClaimingScenarios({
      ...base,
      pia: 1,
      fraMonths: FULL_RETIREMENT_AGES[key].months,
    });
    expect(r.benefit62).toBeCloseTo(early, 4);
    expect(r.benefit70).toBeCloseTo(late, 4);
  });

  test("pays from each claiming age until the last birthday", () => {
    const r = calculateClaimingScenarios(base);
    expect(r.labels[0]).toBe(62);
    expect(r.labels.at(-1)).toBe(85);
    expect(r.final62).toBeCloseTo(1400 * 12 * 23);
    expect(r.finalFra).toBeCloseTo(2000 * 12 * 18);
    expect(r.final70).toBeCloseTo(2480 * 12 * 15);
    expect(r.dataFra.slice(0, 6)).toEqual([0, 0, 0, 0, 0, 0]);
    expect(r.data70.at(-1)).toBe(r.final70);
  });

  test("finds break-even ages to the month", () => {
    const r = calculateClaimingScenarios(base);
    // The totals tie at 78 and 8 months, and at 82 and 6 months.
    expect(formatAge(r.breakEven62vsFra)).toBe("78 and 9 months");
    expect(formatAge(r.breakEvenFravs70)).toBe("82 and 7 months");
  });

  test.each([
    [74, "Claim at 62"],
    [78, "Claim at 62"],
    [79, "Claim at full retirement age"],
    [80, "Claim at full retirement age"],
    [82, "Claim at full retirement age"],
    [83, "Claim at 70"],
  ])("living to %i favors: %s", (lifeExpectancy, best) => {
    const r = calculateClaimingScenarios({ ...base, lifeExpectancy });
    expect(r.bestStrategy).toBe(best);
  });

  test("leaves out break-evens past life expectancy", () => {
    const r = calculateClaimingScenarios({ ...base, lifeExpectancy: 80 });
    expect(r.breakEven62vsFra).not.toBeNull();
    expect(r.breakEvenFravs70).toBeNull();
  });

  test("recommends nothing when the benefit is zero", () => {
    const r = calculateClaimingScenarios({ ...base, pia: 0 });
    expect(r.bestStrategy).toBeNull();
    expect(r.breakEven62vsFra).toBeNull();
    expect(r.breakEvenFravs70).toBeNull();
  });
});

test("formatAge spells out months", () => {
  expect(formatAge(67 * 12)).toBe("67");
  expect(formatAge(67 * 12 + 1)).toBe("67 and 1 month");
});
