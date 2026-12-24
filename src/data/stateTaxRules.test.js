import {
  FILING_STATUS_VALUES,
  FilingStatusEnum,
  JurisdictionEnum,
  STATE_VALUES,
  TAX_YEARS,
} from "../constants";
import {
  calculateDeduction,
  calculateStatePayrollTax,
  calculateTax,
} from "../taxFunctions";
import { STATE_PAYROLL_TAXES } from "./statePayrollTaxData";
import { STATE_TAX_RULES } from "./stateTaxRules";

const SINGLE = FilingStatusEnum.SINGLE.name;
const JOINT = FilingStatusEnum.MARRIED_FILING_JOINTLY.name;
const SEPARATE = FilingStatusEnum.MARRIED_FILING_SEPARATELY.name;
const HEAD = FilingStatusEnum.HEAD_OF_HOUSEHOLD.name;

const stateTax = (state, filingStatus, wages, gains = {}) =>
  calculateTax({
    jurisdiction: JurisdictionEnum[state].name,
    filingStatus,
    ordinaryIncome: wages,
    ...gains,
  })["Total Tax"];
const longTerm = (amount) => ({ longTermCapitalGains: amount });
const shortTerm = (amount) => ({ shortTermCapitalGains: amount });

const jointTax = (state, p1, p2) => stateTax(state, JOINT, { p1, p2 });

describe("two-earner couples", () => {
  test("Alabama and Massachusetts count each spouse's payroll tax", () => {
    expect(jointTax("ALABAMA", 300000, 300000)).toBeCloseTo(
      2 * stateTax("ALABAMA", SINGLE, 300000),
    );
    // $2,000 a person, only for a spouse who paid it
    expect(jointTax("MASSACHUSETTS", 150000, 0)).toBeCloseTo(
      0.05 * (150000 - 8800 - 2000),
    );
    expect(jointTax("MASSACHUSETTS", 75000, 75000)).toBeCloseTo(
      0.05 * (150000 - 8800 - 4000),
    );
  });

  // How much less the couple owes than one earner with the same total.
  test.each([
    ["OHIO", 75000, 75000, 0.05 * (332 + 0.0275 * (146200 - 26050))],
    ["OHIO", 200000, 200000, 0.05 * (332 + 0.0275 * (396200 - 26050))],
    ["OHIO", 250000, 250000, 0],
    ["OHIO", 149900, 100, 0],
    ["SOUTH_CAROLINA", 100000, 30000, 210],
    ["SOUTH_CAROLINA", 100000, 90000, 350],
    ["WISCONSIN", 100000, 10000, 300],
    ["WISCONSIN", 100000, 90000, 480],
    ["VIRGINIA", 100000, 90000, 257.5],
    ["VIRGINIA", 100000, 0, 0],
    ["MARYLAND", 60000, 50000, 0.0475 * 1200],
    ["MARYLAND", 100000, 0, 0],
  ])("%s: %d and %d save %d", (state, p1, p2, saving) => {
    expect(jointTax(state, p1 + p2, 0) - jointTax(state, p1, p2)).toBeCloseTo(
      saving,
    );
  });

  test("Minnesota's marriage credit matches its worked example", () => {
    // Schedule M1MA (2026): lower earner 47,500 and 164,000 of taxable income
    const other = 164000 + 30600 - 47500;
    expect(
      jointTax("MINNESOTA", 194600, 0) - jointTax("MINNESOTA", other, 47500),
    ).toBeCloseTo(8.86); // 8.85 on the form, which rounds each step
    expect(
      jointTax("MINNESOTA", 600000, 0) - jointTax("MINNESOTA", 300000, 300000),
    ).toBeLessThanOrEqual(1894);
  });

  test("a joint total without a split is taxed as one earner's", () => {
    STATE_VALUES.forEach((state) => {
      const tax = (ordinaryIncome) =>
        calculateTax({
          jurisdiction: state,
          filingStatus: JOINT,
          ordinaryIncome,
        })["Total Tax"];
      expect(tax(150000)).toBeCloseTo(tax({ p1: 150000, p2: 0 }));
    });
  });
});

describe("state income tax rules", () => {
  // Worked by hand from the state rules linked in stateTaxRules.js.
  test.each([
    // 90,000 - 8,000 = 82,000 taxable: 4,190.10 on 80,650 + 5.9% of the rest
    ["NEW_YORK", SINGLE, 90000, {}, 4269.75],
    // Fully recaptured by 157,650, so all 192,000 is taxed at 5.9%
    ["NEW_YORK", SINGLE, 200000, {}, 192000 * 0.059],
    // Halfway through the recapture's phase-in: half of the 568.25 benefit
    ["NEW_YORK", SINGLE, 132650, {}, 4190.1 + 0.059 * 44000 + 568.25 / 2],
    // Over 25 million everything is taxed at the top rate
    ["NEW_YORK", JOINT, 30000000, {}, (30000000 - 16050) * 0.109],
    // 2,000 of exemptions; 1.4%, 1.75%, 2.45%, 3.5% and 5.525% brackets
    ["NEW_JERSEY", JOINT, 100000, {}, 280 + 525 + 490 + 350 + 994.5],
    // Exemption credit of 158 for one, 316 for two
    ["CALIFORNIA", SINGLE, 60000, {}, 1573.08],
    ["CALIFORNIA", JOINT, 120000, {}, 3146.16],
    // The 966 credit (6% of the federal deduction) less 1.3% over 18,696
    ["UTAH", SINGLE, 90000, {}, 90000 * 0.0445 - (966 - 0.013 * 71304)],
    // Three quarters of the deduction is left 13,750 into the phase-out
    ["SOUTH_CAROLINA", SINGLE, 53750, {}, 597 + 0.0521 * (42500 - 30000)],
    // 332 plus 2.75% over 26,050, after a 2,400 exemption
    ["OHIO", SINGLE, 40000, {}, 332 + 0.0275 * (37600 - 26050)],
    ["OHIO", SINGLE, 28000, {}, 0],
    // 2% rate phase-out 250 and recapture of 250, 2,700 and 450
    ["CONNECTICUT", SINGLE, 1000000, {}, 66200 + 250 + 250 + 2700 + 450],
    // Deductions are limited to 1,000 a person at 300,000 and above
    ["COLORADO", JOINT, 300000, {}, 0.044 * 298000],
    // Second, higher-income table
    ["ARKANSAS", SINGLE, 202470, {}, 96 + 0.037 * 195200 - 29],
    // Deduction and exemption both gone
    ["RHODE_ISLAND", SINGLE, 300000, {}, 14837.48],
    ["MAINE", SINGLE, 500000, {}, 1589.2 + 2527.88 + 0.0715 * 435150],
  ])("%s %s with wages of %d", (state, status, wages, gains, expected) => {
    expect(stateTax(state, status, wages, gains)).toBeCloseTo(expected, 1);
  });

  // Extra tax from adding gains to 200,000 of wages (single)
  test.each([
    ["ARIZONA", longTerm(10000), 0.025 * 7500],
    ["NORTH_DAKOTA", longTerm(10000), 0.0195 * 6000],
    ["WISCONSIN", longTerm(10000), 0.053 * 7000],
    ["SOUTH_CAROLINA", longTerm(10000), 0.0521 * 5600],
    ["MONTANA", longTerm(10000), 0.041 * 10000],
    ["HAWAII", longTerm(10000), 0.0725 * 10000],
    ["VERMONT", longTerm(10000), 0.076 * 5000],
    ["NEW_MEXICO", longTerm(10000), 0.049 * 7500],
    ["MISSOURI", longTerm(10000), 0],
    ["MISSOURI", shortTerm(10000), 0],
    ["MASSACHUSETTS", longTerm(10000), 0.05 * 10000],
    ["MASSACHUSETTS", shortTerm(10000), 0.085 * 10000],
    ["ILLINOIS", longTerm(10000), 0.0495 * 10000],
  ])("%s taxes gains of %j", (state, gains, expected) => {
    const added =
      stateTax(state, SINGLE, 200000, gains) - stateTax(state, SINGLE, 200000);
    expect(added).toBeCloseTo(expected, 1);
  });

  test("Maryland and Minnesota add taxes on large gains", () => {
    const added = (state, wages, gain) =>
      stateTax(state, SINGLE, wages, longTerm(gain)) -
      stateTax(state, SINGLE, wages + gain);
    expect(added("MARYLAND", 100000, 200000)).toBeCloseTo(0);
    expect(added("MARYLAND", 300000, 200000)).toBeCloseTo(4000);
    expect(added("MINNESOTA", 300000, 900000)).toBeCloseTo(0);
    expect(added("MINNESOTA", 300000, 1500000)).toBeCloseTo(5000);
  });

  test("Alabama and Oregon deduct federal income tax", () => {
    // Federal tax on 73,900 is 10,970; Social Security and Medicare 6,885
    expect(stateTax("ALABAMA", SINGLE, 90000)).toBeCloseTo(
      0.05 * (90000 - 6885 - 1500 - calculateFederal(90000)) - 40,
    );
    // Capped at 8,750, with no credit above 100,000
    expect(stateTax("OREGON", SINGLE, 120000)).toBeCloseTo(
      216.13 + 462.38 + 0.0875 * (120000 - 2910 - 8750 - 11400),
      1,
    );
  });

  test("standard deductions phase out with income", () => {
    const deduction = (state, filingStatus, income) =>
      calculateDeduction({
        jurisdiction: JurisdictionEnum[state].name,
        filingStatus,
        income,
      });
    expect(deduction("WISCONSIN", SINGLE, 20000)).toBe(13960);
    expect(deduction("WISCONSIN", SINGLE, 70120)).toBeCloseTo(7960);
    expect(deduction("WISCONSIN", SINGLE, 200000)).toBe(0);
    // Heads of household never get less than the single amount
    expect(deduction("WISCONSIN", HEAD, 70120)).toBeCloseTo(7960);
    expect(deduction("MINNESOTA", SINGLE, 300000)).toBeCloseTo(13632);
    expect(deduction("MINNESOTA", SINGLE, 2000000)).toBeCloseTo(3060);
    expect(deduction("MAINE", JOINT, 279550)).toBeCloseTo(15700);
  });

  test("itemized deductions replace the standard deduction, not exemptions", () => {
    const tax = calculateTax({
      jurisdiction: JurisdictionEnum.VIRGINIA.name,
      filingStatus: SINGLE,
      ordinaryIncome: 50000,
      deductionType: "itemized",
      itemizedDeduction: 20000,
    })["Total Tax"];
    expect(tax).toBeCloseTo(720 + 0.0575 * (50000 - 20000 - 930 - 17000));
  });

  test.each(
    TAX_YEARS.flatMap((year) => STATE_VALUES.map((state) => [year, state])),
  )("%d: %s tax never falls as income rises", (taxYear, state) => {
    const wagesOnly = (x) => [x, 0];
    const mostlyGains = (x) => [80000, x];
    // Missouri exempts gains but deducts part of the federal tax on them, so
    // gains can lower its tax.
    const mixes =
      state === JurisdictionEnum.MISSOURI.name
        ? [wagesOnly]
        : [wagesOnly, mostlyGains];
    FILING_STATUS_VALUES.forEach((filingStatus) => {
      mixes.forEach((split) => {
        let previous = 0;
        for (let x = 0; x <= 1500000; x += 2500) {
          const [ordinaryIncome, longTermCapitalGains] = split(x);
          const tax = calculateTax({
            taxYear,
            jurisdiction: state,
            filingStatus,
            ordinaryIncome,
            longTermCapitalGains,
          })["Total Tax"];
          // Half a dollar allows for rounded amounts in the states' tables
          if (!(tax >= previous - 0.5)) {
            throw new Error(`${filingStatus} at ${x}: ${previous} to ${tax}`);
          }
          previous = tax;
        }
      });
    });
  });

  test.each(TAX_YEARS)("%d rules exist only for known states", (year) => {
    Object.keys(STATE_TAX_RULES[year]).forEach((state) =>
      expect(STATE_VALUES).toContain(state),
    );
  });

  test("a state gives the same income tax alone or alongside federal", () => {
    ["california", "new-york", "washington", "alabama"].forEach((state) => {
      const incomes = {
        filingStatus: SEPARATE,
        ordinaryIncome: 300000,
        shortTermCapitalGains: -10000,
        longTermCapitalGains: 500000,
      };
      const alone = calculateTax({ jurisdiction: state, ...incomes });
      const alongside = calculateTax({
        jurisdiction: "federal",
        stateJurisdiction: state,
        ...incomes,
      });
      const label = `${
        Object.values(JurisdictionEnum).find(({ name }) => name === state)
          .readable
      } Income Tax`;
      expect(alongside[label]).toBeCloseTo(alone["Total Tax"]);
    });
  });
});

describe("2027 state income tax", () => {
  // Worked out by hand from the published 2027 amounts.
  test.each([
    // 183,400 taxable: 25,000 at 3.7%, 75,000 at 4.2%, 83,400 at 4.4%
    ["COLORADO", SINGLE, 200000, 925 + 3150 + 3669.6],
    ["ILLINOIS", SINGLE, 100000, 0.0495 * (100000 - 3025)],
    ["INDIANA", SINGLE, 100000, 0.029 * 99000],
    ["KENTUCKY", SINGLE, 100000, 0.035 * (100000 - 3470)],
    ["MICHIGAN", JOINT, 100000, 0.0425 * (100000 - 12200)],
    ["NORTH_CAROLINA", SINGLE, 100000, 0.0349 * (100000 - 12750)],
    // 83,400 taxable: 65,000 at 4.7%, 18,400 at 5.4%
    ["MONTANA", SINGLE, 100000, 3055 + 993.6],
    // 83,050 taxable at 3.75%
    ["RHODE_ISLAND", SINGLE, 100000, 0.0375 * (100000 - 11550 - 5400)],
    // 77,950 taxable: 28,250 at 5.8%, 38,600 at 6.75%, 11,100 at 7.15%
    ["MAINE", SINGLE, 100000, 1638.5 + 2605.5 + 793.65],
    // 84,200 taxable: 34,390 at 5.35%, 49,810 at 6.8%
    ["MINNESOTA", SINGLE, 100000, 1839.865 + 3387.08],
  ])("%s, %s, on wages of %d", (state, filingStatus, wages, expected) => {
    expect(
      calculateTax({
        taxYear: 2027,
        jurisdiction: JurisdictionEnum[state].name,
        filingStatus,
        ordinaryIncome: wages,
      })["Total Tax"],
    ).toBeCloseTo(expected);
  });
});

describe("state payroll taxes", () => {
  test.each([
    ["CALIFORNIA", [100000], 1300],
    // 44,800 at 0.425% plus 171,100 at 0.42%
    ["NEW_JERSEY", [500000], 190.4 + 718.62],
    ["NEW_YORK", [500000], 411.91 + 31.2],
    ["NEW_YORK", [5000], 21.6 + 25],
    ["OREGON", [200000], 184500 * 0.006 + 200],
    ["TEXAS", [100000], 0],
    // Caps apply to each earner
    ["RHODE_ISLAND", [150000, 150000], 2200],
    ["RHODE_ISLAND", [300000], 1100],
  ])("%s on wages of %j", (state, earners, expected) => {
    expect(
      calculateStatePayrollTax(JurisdictionEnum[state].name, earners),
    ).toBeCloseTo(expected);
  });

  test.each([
    ["CALIFORNIA", [100000], 1400],
    ["MARYLAND", [300000], 192300 * 0.0045],
    // 46,400 at 0.425% plus 177,100 at 0.48%
    ["NEW_JERSEY", [500000], 197.2 + 850.08],
    ["NEW_YORK", [500000], 451.81 + 31.2],
    ["RHODE_ISLAND", [150000], 1200],
  ])("%s in 2027 on wages of %j", (state, earners, expected) => {
    expect(
      calculateStatePayrollTax(JurisdictionEnum[state].name, earners, 2027),
    ).toBeCloseTo(expected);
  });

  test("are their own line next to federal taxes, on wages only", () => {
    const taxes = calculateTax({
      jurisdiction: "federal",
      stateJurisdiction: "california",
      filingStatus: JOINT,
      ordinaryIncome: { first: 100000, second: 50000 },
      longTermCapitalGains: 100000,
    });
    expect(taxes["California Payroll Tax"]).toBeCloseTo(1950);
    expect(
      calculateTax({
        jurisdiction: "california",
        filingStatus: JOINT,
        ordinaryIncome: 150000,
      }),
    ).not.toHaveProperty("California Payroll Tax");
  });

  test.each(TAX_YEARS)("%d: only known states, sensible rates", (year) => {
    Object.entries(STATE_PAYROLL_TAXES[year]).forEach(([state, taxes]) => {
      expect(STATE_VALUES).toContain(state);
      taxes.forEach(({ rate }) => {
        expect(rate).toBeGreaterThan(0);
        expect(rate).toBeLessThan(0.02);
      });
    });
  });
});

function calculateFederal(wages) {
  return calculateTax({
    jurisdiction: "federal",
    filingStatus: SINGLE,
    ordinaryIncome: wages,
  })["Federal Income Tax"];
}
