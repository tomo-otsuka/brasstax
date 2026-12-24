import { STATE_TAX_DATA } from "../data/stateTaxData.js";
import { compareStateTaxes, sortStateRows } from "./stateComparison";

const rows = compareStateTaxes({
  income: 150000,
  homeValue: 500000,
  spending: 40000,
  filingStatus: "single",
});

describe("compareStateTaxes", () => {
  test("returns one row per state with totals that add up", () => {
    expect(rows).toHaveLength(Object.keys(STATE_TAX_DATA[2026]).length);
    rows.forEach((r) => {
      expect(r.totalTax).toBeCloseTo(
        r.incomeTax + r.payrollTax + r.propertyTax + r.salesTax,
      );
      expect(r.incomeTax).toBeGreaterThanOrEqual(0);
    });
  });

  test("Washington has no income tax", () => {
    const wa = rows.find((r) => r.stateName === "Washington");
    expect(wa.incomeTax).toBe(0);
    expect(wa.propertyTax).toBeCloseTo(
      500000 * STATE_TAX_DATA[2026].washington.property_tax_rate,
    );
  });

  test("adds a typical county tax in Maryland and Indiana only", () => {
    const withCounty = rows.filter((r) => r.hasCountyTax);
    expect(withCounty.map((r) => r.stateName).sort()).toEqual([
      "Indiana",
      "Maryland",
    ]);
    // 1,000 exemption; 2.95% state and 2.02% county
    const indiana = rows.find((r) => r.stateName === "Indiana");
    expect(indiana.incomeTax).toBeCloseTo(149000 * (0.0295 + 0.0202));
  });

  test("adds state payroll taxes on one earner's wages", () => {
    const payroll = (name) => rows.find((r) => r.stateName === name).payrollTax;
    expect(payroll("California")).toBeCloseTo(150000 * 0.013);
    // Capped at 100,000 of wages
    expect(payroll("Rhode Island")).toBeCloseTo(1100);
    expect(payroll("Texas")).toBe(0);
  });

  test("sales tax includes average local rates", () => {
    const salesTax = (name) => rows.find((r) => r.stateName === name).salesTax;
    expect(salesTax("Louisiana")).toBeCloseTo(40000 * 0.1013);
    expect(salesTax("Alabama")).toBeCloseTo(40000 * 0.0946);
    expect(salesTax("Colorado")).toBeCloseTo(40000 * 0.0789);
  });

  test("clamps negative home value and spending to zero", () => {
    const r = compareStateTaxes({
      income: 0,
      homeValue: -1,
      spending: -1,
      filingStatus: "single",
    });
    r.forEach((row) => {
      expect(row.propertyTax).toBe(0);
      expect(row.salesTax).toBe(0);
    });
  });
});

describe("sortStateRows", () => {
  test("sorts numerically in both directions without mutating input", () => {
    const before = rows.map((r) => r.stateName);
    const asc = sortStateRows(rows, "totalTax", "asc");
    const desc = sortStateRows(rows, "totalTax", "desc");
    for (let i = 1; i < asc.length; i++) {
      expect(asc[i].totalTax).toBeGreaterThanOrEqual(asc[i - 1].totalTax);
      expect(desc[i].totalTax).toBeLessThanOrEqual(desc[i - 1].totalTax);
    }
    expect(rows.map((r) => r.stateName)).toEqual(before);
  });

  test("sorts by state name alphabetically", () => {
    const names = sortStateRows(rows, "stateName", "asc").map(
      (r) => r.stateName,
    );
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });
});
