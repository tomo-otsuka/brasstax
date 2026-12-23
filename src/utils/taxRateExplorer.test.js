import { calculateTax } from "../taxFunctions";
import { marginalRateSeries, taxOnFirstDollars } from "./taxRateExplorer";

const mix = {
  ordinaryIncome: 100000,
  shortTermCapitalGains: 20000,
  longTermCapitalGains: 30000,
  filingStatus: "single",
  selectedState: "washington",
};

const taxFor = (ordinary, shortTerm, longTerm) =>
  calculateTax({
    jurisdiction: "federal",
    filingStatus: "single",
    ordinaryIncome: ordinary,
    shortTermCapitalGains: shortTerm,
    longTermCapitalGains: longTerm,
    stateJurisdiction: "washington",
  });

describe("taxOnFirstDollars", () => {
  test("fills ordinary income first", () => {
    expect(taxOnFirstDollars({ ...mix, income: 60000 })).toEqual(
      taxFor(60000, 0, 0),
    );
  });

  test("then short-term gains, then long-term gains", () => {
    expect(taxOnFirstDollars({ ...mix, income: 110000 })).toEqual(
      taxFor(100000, 10000, 0),
    );
    expect(taxOnFirstDollars({ ...mix, income: 150000 })).toEqual(
      taxFor(100000, 20000, 30000),
    );
  });

  test("never exceeds the actual income mix", () => {
    expect(taxOnFirstDollars({ ...mix, income: 1e9 })).toEqual(
      taxFor(100000, 20000, 30000),
    );
  });
});

describe("marginalRateSeries", () => {
  // A flat 10% tax on everything plus a $50 lump at $500.
  const taxAt = (x) => {
    const flat = x * 0.1;
    const lump = x >= 500 ? 50 : 0;
    return { Flat: flat, Lump: lump, "Total Tax": flat + lump };
  };

  test.each([
    [50, 1, 51],
    [1053, 10, 107],
    [87000, 500, 175],
    [1000000, 5000, 201],
  ])("samples %p of income in round steps of %p", (total, step, count) => {
    const { labels } = marginalRateSeries(total, taxAt);
    expect(labels[0]).toBe(0);
    expect(labels[1]).toBe(step);
    expect(labels[labels.length - 1]).toBe(total);
    expect(labels.length).toBe(count);
  });

  test("computes effective and per-tax marginal rates", () => {
    const { labels, effectiveRates, marginalRatesByTax } = marginalRateSeries(
      1000,
      taxAt,
    );
    expect(Object.keys(marginalRatesByTax)).toEqual(["Flat", "Lump"]);
    marginalRatesByTax.Flat.slice(1).forEach((r) => expect(r).toBeCloseTo(0.1));
    const jump = labels.indexOf(500);
    expect(marginalRatesByTax.Lump[jump]).toBeCloseTo(50 / 5);
    expect(marginalRatesByTax.Lump[jump + 1]).toBe(0);
    expect(effectiveRates[0]).toBe(0);
    expect(effectiveRates[labels.length - 1]).toBeCloseTo(150 / 1000);
  });

  test("zero income yields a single point", () => {
    const r = marginalRateSeries(0, taxAt);
    expect(r.labels).toEqual([0]);
    expect(r.effectiveRates).toEqual([0]);
    expect(r.marginalRatesByTax.Flat).toEqual([0]);
  });
});
