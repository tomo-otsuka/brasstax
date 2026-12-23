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
});
