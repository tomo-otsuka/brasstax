import { calculateTax } from "../taxFunctions";

const taxFor = (stateJurisdiction, city, incomes = {}) =>
  calculateTax({
    jurisdiction: "federal",
    filingStatus: "single",
    ordinaryIncome: 150000,
    longTermCapitalGains: 20000,
    stateJurisdiction,
    city,
    ...incomes,
  });

describe("calculateTax with a city", () => {
  test("adds nothing when no city is chosen or it is in another state", () => {
    const base = taxFor("missouri", null);
    expect(taxFor("missouri", { id: "new-york-city" })).toEqual(base);
  });

  test("includes the city's line in the total", () => {
    const base = taxFor("missouri", null)["Total Tax"];
    const tax = taxFor("missouri", { id: "kansas-city" });
    expect(tax["Kansas City Tax"]).toBeCloseTo(1500);
    expect(tax["Total Tax"]).toBeCloseTo(base + 1500);
  });

  // The IT-2105 schedule rounds its base amounts to whole dollars.
  test.each([
    ["single", 1813 + 0.03876 * 112000],
    ["married-filing-jointly", 3264 + 0.03876 * 63950],
    ["head-of-household", 2176 + 0.03876 * 98800],
  ])("NYC matches the state schedule for %s", (filingStatus, expected) => {
    const tax = taxFor(
      "new-york",
      { id: "new-york-city" },
      { filingStatus, longTermCapitalGains: 20000 },
    );
    expect(Math.abs(tax["New York City Tax"] - expected)).toBeLessThan(1);
  });

  test("Yonkers residents pay a share of state tax", () => {
    const tax = taxFor("new-york", { id: "yonkers" });
    expect(tax["Yonkers Tax"]).toBeCloseTo(tax["New York Income Tax"] * 0.1675);
  });

  test("Yonkers commuters get the exclusion per earner, on wages only", () => {
    const tax = taxFor(
      "new-york",
      { id: "yonkers", worksOnly: true },
      { ordinaryIncome: { p1: 20000, p2: 50000 } },
    );
    expect(tax["Yonkers Tax"]).toBeCloseTo((18000 + 50000) * 0.005);
  });

  test("Philadelphia charges commuters less than residents", () => {
    const resident = taxFor("pennsylvania", { id: "philadelphia" });
    const commuter = taxFor("pennsylvania", {
      id: "philadelphia",
      worksOnly: true,
    });
    expect(resident["Philadelphia Tax"]).toBeCloseTo(5606.25);
    expect(commuter["Philadelphia Tax"]).toBeCloseTo(5141.25);
  });

  test("Detroit taxes residents' gains but only commuters' wages", () => {
    const resident = taxFor("michigan", { id: "detroit" });
    const commuter = taxFor("michigan", { id: "detroit", worksOnly: true });
    expect(resident["Detroit Tax"]).toBeCloseTo(169400 * 0.024);
    expect(commuter["Detroit Tax"]).toBeCloseTo(149400 * 0.012);
  });

  test("Detroit allows two exemptions on a joint return and never goes negative", () => {
    const joint = { filingStatus: "married-filing-jointly" };
    expect(
      taxFor("michigan", { id: "detroit" }, joint)["Detroit Tax"],
    ).toBeCloseTo(168800 * 0.024);
    const noIncome = { ordinaryIncome: 0, longTermCapitalGains: 0 };
    expect(taxFor("michigan", { id: "detroit" }, noIncome)["Detroit Tax"]).toBe(
      0,
    );
  });

  test("Other applies the typed rate to wages", () => {
    const tax = taxFor("ohio", { id: "other-ohio", rate: 0.025 });
    expect(tax["City Tax"]).toBeCloseTo(3750);
  });
});
