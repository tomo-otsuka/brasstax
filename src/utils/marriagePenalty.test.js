import { calculateMarriagePenalty, sumBreakdowns } from "./marriagePenalty";
import { calculateTax } from "../taxFunctions";

const person = (ordinaryIncome, stcg = 0, ltcg = 0) => ({
  ordinaryIncome,
  shortTermCapitalGains: stcg,
  longTermCapitalGains: ltcg,
});

describe("sumBreakdowns", () => {
  test("adds matching keys and keeps keys present on only one side", () => {
    expect(sumBreakdowns({ a: 1, b: 2 }, { b: 3, c: 4 })).toEqual({
      a: 1,
      b: 5,
      c: 4,
    });
  });
});

describe("calculateMarriagePenalty", () => {
  test.each(["district-of-columbia", "mississippi", "virginia", "maryland"])(
    "%s tax with a large capital loss doesn't depend on who is listed first",
    (state) => {
      const p1 = person(150000, -20000, 5000);
      const p2 = person(20000, -50000);
      const joint = (a, b) =>
        calculateMarriagePenalty(a, b, state).taxMarried["Total Tax"];
      expect(joint(p1, p2)).toBeCloseTo(joint(p2, p1));
    },
  );

  test("only the usable part of a capital loss counts as a spouse's income", () => {
    // With $3,000 of the loss usable, person 2 has $47,000 of income.
    const jointTax = (second) =>
      calculateMarriagePenalty(person(50000), second, "virginia").taxMarried[
        "Virginia Income Tax"
      ];
    expect(jointTax(person(50000, -50000))).toBeCloseTo(
      jointTax(person(47000)),
    );
  });

  test("single returns match calculateTax for each person", () => {
    const p1 = person(90000, 1000, 2000);
    const r = calculateMarriagePenalty(p1, person(40000), "texas");
    expect(r.tax1).toEqual(
      calculateTax({
        jurisdiction: "federal",
        filingStatus: "single",
        ...p1,
        stateJurisdiction: "texas",
      }),
    );
  });

  test("taxDifference is MFJ minus the two single returns", () => {
    const r = calculateMarriagePenalty(
      person(150000),
      person(20000),
      "california",
    );
    expect(r.taxDifference["Total Tax"]).toBeCloseTo(
      r.taxMarried["Total Tax"] - r.tax1["Total Tax"] - r.tax2["Total Tax"],
    );
  });

  test("a single-earner couple in a no-tax state gets a marriage bonus", () => {
    const r = calculateMarriagePenalty(person(200000), person(0), "texas");
    expect(r.taxDifference["Total Tax"]).toBeLessThan(0);
  });

  test("MFS combined sums both separate returns", () => {
    const r = calculateMarriagePenalty(
      person(300000),
      person(300000),
      "new-york",
    );
    expect(r.taxMFSCombined["Total Tax"]).toBeCloseTo(
      r.taxMFS1["Total Tax"] + r.taxMFS2["Total Tax"],
    );
  });

  test("NYC's joint brackets add a penalty for two equal earners", () => {
    const r = calculateMarriagePenalty(
      person(100000),
      person(100000),
      "new-york",
      { id: "new-york-city" },
    );
    expect(r.taxDifference["New York City Tax"]).toBeGreaterThan(0);
    expect(r.taxMFSCombined["New York City Tax"]).toBeGreaterThan(0);
  });

  test("community property states split shared income on separate returns", () => {
    const r = calculateMarriagePenalty(person(300000), person(0), "california");
    // Halves of the income land in the same brackets as a joint return.
    ["Federal Income Tax", "California Income Tax"].forEach((key) =>
      expect(r.taxMFSCombined[key]).toBeCloseTo(r.taxMarried[key]),
    );
    // Payroll taxes still follow the earner: 0.9% over $125,000.
    expect(r.taxMFS1["Additional Medicare Tax"]).toBeCloseTo(1575);
    expect(r.taxMFS2["Social Security Tax"]).toBe(0);
    expect(r.taxMFSCombined["Total Tax"]).toBeCloseTo(
      r.taxMarried["Total Tax"] + 1575 - 450,
    );
  });

  test("other states tax each spouse on their own income", () => {
    const r = calculateMarriagePenalty(person(300000), person(0), "florida");
    expect(r.taxMFS2["Total Tax"]).toBe(0);
  });

  test("Washington spouses share one capital gains deduction", () => {
    const r = calculateMarriagePenalty(
      person(0, 0, 500000),
      person(0, 0, 500000),
      "washington",
    );
    const key = "Washington Income Tax";
    expect(r.taxMarried[key]).toBeCloseTo(0.07 * 710000);
    expect(r.taxMFSCombined[key]).toBeCloseTo(0.07 * 710000);
  });

  test.each([
    ["arkansas", "Arkansas"],
    ["delaware", "Delaware"],
    ["district-of-columbia", "District of Columbia"],
    ["kentucky", "Kentucky"],
    ["mississippi", "Mississippi"],
  ])("%s has no state penalty for equal earners", (state, name) => {
    const r = calculateMarriagePenalty(person(75000), person(75000), state);
    expect(r.taxMarried[`${name} Income Tax`]).toBeGreaterThan(0);
    expect(
      Math.round(r.taxDifference[`${name} Income Tax`]),
    ).toBeLessThanOrEqual(0);
  });

  test("Missouri taxes each spouse's share of joint taxable income", () => {
    // (150,000 - 32,200) / 2 each; no federal tax deduction over $125,000
    const r = calculateMarriagePenalty(
      person(75000),
      person(75000),
      "missouri",
    );
    const single = calculateTax({
      jurisdiction: "missouri",
      filingStatus: "single",
      ordinaryIncome: 58900 + 16100,
      deductionType: "standard",
    })["Total Tax"];
    // Singles this size also deduct 15% of their $7,670 of federal tax.
    expect(r.taxMarried["Missouri Income Tax"]).toBeCloseTo(
      2 * (single + 0.047 * 0.15 * 7670),
    );
  });

  test("gains count toward the spouse who has them", () => {
    const key = "Delaware Income Tax";
    const even = calculateMarriagePenalty(
      person(20000, 40000),
      person(60000),
      "delaware",
    );
    const uneven = calculateMarriagePenalty(
      person(20000),
      person(60000, 40000),
      "delaware",
    );
    expect(even.taxMarried[key]).toBeLessThan(uneven.taxMarried[key]);
  });
});
