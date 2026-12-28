import {
  FILING_STATUS_VALUES,
  JurisdictionNameToEnum,
  TAX_YEARS,
} from "../constants";
import {
  calculateFederalIncomeTax,
  calculateStateIncomeTax,
} from "../taxFunctions";
import { calculateEstimatedTaxes } from "../utils/estimatedTaxes";
import { STATE_SENIOR_RULES } from "./stateSeniorRules";

const tax = (jurisdiction, ordinaryIncome, inputs = {}) =>
  calculateStateIncomeTax({
    jurisdiction,
    filingStatus: "single",
    ordinaryIncome,
    ...inputs,
  });
// How much less tax there is with `people65` than with nobody 65 or older.
const saved = (jurisdiction, income, { people65 = 1, ...inputs } = {}) =>
  tax(jurisdiction, income, inputs) -
  tax(jurisdiction, income, { ...inputs, people65 });
const joint = { filingStatus: "married-filing-jointly" };

test("only names real states", () => {
  TAX_YEARS.forEach((year) =>
    Object.keys(STATE_SENIOR_RULES[year]).forEach((state) =>
      expect(JurisdictionNameToEnum[state]).toBeDefined(),
    ),
  );
});

test("lowers or keeps the tax everywhere it isn't tied to federal tax", () => {
  const tiedToFederalTax = ["alabama", "missouri", "oregon"];
  TAX_YEARS.forEach((taxYear) =>
    Object.keys(STATE_SENIOR_RULES[taxYear])
      .filter((state) => !tiedToFederalTax.includes(state))
      .forEach((state) =>
        FILING_STATUS_VALUES.forEach((filingStatus) =>
          [0, 15000, 40000, 90000, 300000, 2000000].forEach((income) => {
            const result = saved(state, income, { taxYear, filingStatus });
            expect(result).toBeGreaterThanOrEqual(-1e-6);
          }),
        ),
      ),
  );
});

test("has no effect without anyone 65 or older", () => {
  expect(tax("georgia", 80000, { people65: 0 })).toBe(tax("georgia", 80000));
});

test("Alabama deducts less federal tax", () => {
  expect(saved("alabama", 60000)).toBeCloseTo(-0.05 * 8050 * 0.12);
});

test("Arizona gives $2,100 and the federal senior deduction", () => {
  expect(saved("arizona", 60000)).toBeCloseTo(0.025 * 8100);
  // The senior deduction is down to $4,500.
  expect(saved("arizona", 100000)).toBeCloseTo(0.025 * 6600);
});

test("Arkansas, California and Ohio give credits", () => {
  expect(saved("arkansas", 60000)).toBeCloseTo(58);
  expect(saved("california", 60000)).toBeCloseTo(158);
  expect(saved("california", 60000, { ...joint, people65: 2 })).toBeCloseTo(
    2 * 158,
  );
  expect(saved("ohio", 60000)).toBeCloseTo(50);
  expect(saved("ohio", 150000)).toBeCloseTo(0);
});

test("credits don't make the tax negative", () => {
  expect(tax("kentucky", 3500, { people65: 1 })).toBe(0);
});

test("Colorado follows the federal deductions, with either type", () => {
  const rate = 0.044;
  expect(saved("colorado", 60000)).toBeCloseTo(rate * 8050);
  const itemized = { deductionType: "itemized", itemizedDeduction: 20000 };
  expect(saved("colorado", 60000, itemized)).toBeCloseTo(rate * 6000);
});

describe("Georgia", () => {
  const all = { people65: 1, earnedIncome: 0 };

  test("excludes up to $65,000 of income that isn't from work", () => {
    expect(tax("georgia", 75000, all)).toBe(0);
    expect(tax("georgia", 100000, all)).toBeCloseTo(0.0499 * 20000);
    expect(tax("georgia", 100000, { ...all, taxYear: 2027 })).toBeCloseTo(
      0.0499 * 15000,
    );
  });

  test("excludes only $5,000 a person of earnings", () => {
    expect(saved("georgia", 100000)).toBeCloseTo(0.0499 * 5000);
    expect(saved("georgia", 100000, { earnedIncome: 80000 })).toBeCloseTo(
      0.0499 * 25000,
    );
    expect(saved("georgia", 200000, { ...joint, people65: 2 })).toBeCloseTo(
      0.0499 * 10000,
    );
  });

  test("gets the kind of income from Estimated Taxes", () => {
    const run = (inputs) =>
      calculateEstimatedTaxes({
        jurisdiction: "georgia",
        filingStatus: "single",
        timePeriod: 3,
        deductionType: "standard",
        people65: 1,
        ...inputs,
      }).fullYear;
    expect(run({ wages: 100000 }).deduction).toBe(15000 + 5000);
    expect(run({ otherIncome: 100000 }).deduction).toBe(15000 + 65000);
    expect(
      run({ investmentIncome: 20000, longTermCapitalGains: 80000 })
        .taxBreakdown["Total Tax"],
    ).toBeCloseTo(0.0499 * 20000);
  });
});

test("Illinois and Indiana change with income", () => {
  expect(saved("illinois", 60000)).toBeCloseTo(0.0495 * 1000);
  expect(saved("illinois", 260000)).toBeCloseTo(0);
  expect(saved("indiana", 39000)).toBeCloseTo(0.0295 * 1500);
  expect(saved("indiana", 60000)).toBeCloseTo(0.0295 * 1000);
});

test("Maryland's credit depends on income and how many are 65", () => {
  const credit = (income, inputs) =>
    STATE_SENIOR_RULES[2026].maryland.credit({
      income,
      filingStatus: "single",
      people65: 1,
      ...inputs,
    });
  expect(credit(100000)).toBe(1000);
  expect(credit(100001)).toBe(0);
  expect(credit(150000, joint)).toBe(1000);
  expect(credit(150000, { ...joint, people65: 2 })).toBe(1750);
});

test("New Mexico's exemption shrinks in steps", () => {
  const deduction = (income) =>
    STATE_SENIOR_RULES[2026]["new-mexico"].deduction({
      income,
      filingStatus: "single",
      people65: 1,
    });
  expect(deduction(18000)).toBe(8000);
  expect(deduction(18001)).toBe(7000);
  expect(deduction(28500)).toBe(1000);
  expect(deduction(28501)).toBe(0);
});

test("Virginia's deduction shrinks a dollar for each dollar", () => {
  const top = 0.0575;
  expect(saved("virginia", 50000)).toBeCloseTo(top * 12800);
  expect(saved("virginia", 55000)).toBeCloseTo(top * 7800);
  expect(saved("virginia", 70000)).toBeCloseTo(top * 800);
  expect(saved("virginia", 85000, { ...joint, people65: 2 })).toBeCloseTo(
    top * (1600 + 14000),
  );
});

test("county tax falls with the state's taxable income", () => {
  const run = (people65) =>
    calculateEstimatedTaxes({
      jurisdiction: "maryland",
      filingStatus: "single",
      timePeriod: 3,
      deductionType: "standard",
      wages: 90000,
      city: { id: "maryland-howard" },
      people65,
    }).fullYear;
  expect(run(0).localTax.amount - run(1).localTax.amount).toBeCloseTo(
    0.032 * 1000,
  );
});

test("Oregon uses its own 2027 figures", () => {
  // The withholding formula for this much taxable income gives $971 plus 8.75%
  // over $11,750, which counts the $272 credit once too often.
  const federalTax = calculateFederalIncomeTax(60000, "single", 2027);
  const taxable = 60000 - 3000 - federalTax;
  expect(tax("oregon", 60000, { taxYear: 2027 })).toBeCloseTo(
    971 - 2 * 272 + 0.0875 * (taxable - 11750),
    0,
  );
});
