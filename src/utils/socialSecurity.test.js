import { calculateClaimingScenarios } from "./socialSecurity";

describe("calculateClaimingScenarios", () => {
  const base = { pia: 2000, fra: 67, cola: 0, lifeExpectancy: 85 };

  test("computes monthly benefits for each claiming age", () => {
    const r = calculateClaimingScenarios(base);
    expect(r.benefit62).toBeCloseTo(1400); // 30% reduction at FRA 67
    expect(r.benefitFra).toBe(2000);
    expect(r.benefit70).toBeCloseTo(2480); // 3 years x 8% delayed credits
  });

  test("uses a 25% early reduction when FRA is 66", () => {
    const r = calculateClaimingScenarios({ ...base, fra: 66 });
    expect(r.benefit62).toBeCloseTo(1500);
    expect(r.benefit70).toBeCloseTo(2640);
  });

  test("accumulates benefits from each claiming age through life expectancy", () => {
    const r = calculateClaimingScenarios(base);
    expect(r.labels[0]).toBe(62);
    expect(r.labels[r.labels.length - 1]).toBe(85);
    // 24 years at age 62+, 19 years at 67+, 16 years at 70+ (no COLA)
    expect(r.final62).toBeCloseTo(1400 * 12 * 24);
    expect(r.finalFra).toBeCloseTo(2000 * 12 * 19);
    expect(r.final70).toBeCloseTo(2480 * 12 * 16);
    expect(r.dataFra.slice(0, 5)).toEqual([0, 0, 0, 0, 0]);
  });

  test("finds break-even ages and the best strategy", () => {
    const r = calculateClaimingScenarios(base);
    expect(r.breakEven62vsFra).toBe(78);
    expect(r.breakEvenFravs70).toBe(82);
    expect(r.bestStrategy).toBe("Claim at 70");
    expect(r.highestValue).toBe(r.final70);
  });

  test("favors claiming at 62 for a short life expectancy", () => {
    const r = calculateClaimingScenarios({ ...base, lifeExpectancy: 72 });
    expect(r.bestStrategy).toBe("Claim at 62");
    expect(r.breakEvenFravs70).toBeNull();
  });

  test("applies COLA growth from age 62", () => {
    const r = calculateClaimingScenarios({ ...base, cola: 2 });
    expect(r.data62[1] - r.data62[0]).toBeCloseTo(1400 * 12 * 1.02);
  });
});
