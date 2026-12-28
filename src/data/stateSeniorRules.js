import { byStatus, FilingStatusEnum, JurisdictionEnum } from "../constants";
import { calculateSeniorDeduction } from "../utils/ageDeduction";
import { AGE_65_DEDUCTION } from "./federalTaxData.js";
import { californiaCredit } from "./stateTaxRules.js";

/**
 * What states give people 65 or older on top of the rules in
 * `stateTaxRules.js`, checked in December 2026. Each state may set:
 * - `standardDeduction(context)`: addition to the standard deduction, for each
 *   person 65 or older, before any phase-out
 * - `deduction(context)`: total deduction or exemption, with either deduction
 *   type
 * - `credit(context)`: total nonrefundable credit
 *
 * The context is the one state tax rules get, where `people65` is how many of
 * the filers are 65 or older and `earnedIncome` is the part of `ordinaryIncome`
 * from work.
 *
 * Left out, because they depend on details the site doesn't ask for: tax breaks
 * only for pensions, retirement accounts or Social Security, ones that start at
 * another age (Michigan's at 67), and Minnesota's subtraction and other help for
 * low incomes.
 */

const eachPerson65 =
  (amount) =>
  ({ people65 }) =>
    amount * people65;

const byFilingStatus =
  (amounts) =>
  ({ filingStatus }) =>
    amounts[filingStatus];

const isSeparate = (filingStatus) =>
  filingStatus === FilingStatusEnum.MARRIED_FILING_SEPARATELY.name;

const federalStandardDeduction = ({ taxYear, filingStatus }) =>
  AGE_65_DEDUCTION[taxYear][filingStatus];

// States that also take off the federal senior deduction, because they start
// from federal taxable income or adopted it.
const federal = {
  standardDeduction: federalStandardDeduction,
  deduction: calculateSeniorDeduction,
};

/**
 * dor.georgia.gov: retirement income exclusion. It covers investment income and
 * gains as well as pensions, but at most $5,000 a person of earnings. On a joint
 * return with one person 65 or older, all the income is assumed to be theirs.
 */
const GEORGIA_EARNED_LIMIT = 5000;
const georgia = (limit) => ({
  deduction: ({ income, earnedIncome, people65 }) => {
    const earned = Math.min(earnedIncome, income);
    return Math.min(
      limit * people65,
      income - earned + Math.min(earned, GEORGIA_EARNED_LIMIT * people65),
    );
  },
});

// tax.newmexico.gov: PIT-ADJ, line 13. $8,000, less $1,000 for each `step` of
// income over `start` or part of one.
const NEW_MEXICO_JOINT = { start: 30000, step: 3000 };
const NEW_MEXICO = byStatus(
  { start: 18000, step: 1500 },
  NEW_MEXICO_JOINT,
  { start: 15000, step: 1500 },
  NEW_MEXICO_JOINT,
);

const OKLAHOMA_MAX_INCOME = byStatus(15000, 25000, 12500, 19000);

const STATE_SENIOR_RULES_2026 = {
  // Nothing of its own, but the federal tax it deducts is lower.
  [JurisdictionEnum.ALABAMA.name]: {},
  // azdor.gov: 2026 Form 140 instructions. The standard deduction is the same.
  [JurisdictionEnum.ARIZONA.name]: {
    deduction: (context) =>
      2100 * context.people65 + calculateSeniorDeduction(context),
  },
  // dfa.arkansas.gov: AR1000F instructions. The second $29 is for people who
  // don't use the exemption for retirement income.
  [JurisdictionEnum.ARKANSAS.name]: { credit: eachPerson65(2 * 29) },
  // ftb.ca.gov: Form 540 instructions
  [JurisdictionEnum.CALIFORNIA.name]: {
    credit: (context) => context.people65 * californiaCredit(context),
  },
  // tax.colorado.gov: starts from federal taxable income
  [JurisdictionEnum.COLORADO.name]: federal,
  // delcode.delaware.gov: 30 Del. C. 1108 and 1110
  [JurisdictionEnum.DELAWARE.name]: {
    standardDeduction: () => 2500,
    credit: eachPerson65(110),
  },
  // code.dccouncil.gov: D.C. Code 47-1801.04 and 47-1803.04
  [JurisdictionEnum.DISTRICT_OF_COLUMBIA.name]: federal,
  [JurisdictionEnum.GEORGIA.name]: georgia(65000),
  // tax.hawaii.gov: Form N-11 instructions
  [JurisdictionEnum.HAWAII.name]: { deduction: eachPerson65(1144) },
  // tax.idaho.gov: Form 40 instructions
  [JurisdictionEnum.IDAHO.name]: federal,
  // tax.illinois.gov: Form IL-1040 instructions
  [JurisdictionEnum.ILLINOIS.name]: {
    deduction: ({ income, people, people65 }) =>
      income > 250000 * people ? 0 : 1000 * people65,
  },
  // in.gov/dor: tax information for seniors
  [JurisdictionEnum.INDIANA.name]: {
    deduction: ({ income, filingStatus, people65 }) =>
      people65 *
      (1000 + (income < (isSeparate(filingStatus) ? 20000 : 40000) ? 500 : 0)),
  },
  // revenue.iowa.gov: starts from federal taxable income, with a $20 credit
  [JurisdictionEnum.IOWA.name]: { ...federal, credit: eachPerson65(20) },
  // ksrevenue.gov: income tax booklet
  [JurisdictionEnum.KANSAS.name]: {
    standardDeduction: byFilingStatus(byStatus(850, 700, 700, 850)),
  },
  // revenue.ky.gov: Schedule ITC
  [JurisdictionEnum.KENTUCKY.name]: { credit: eachPerson65(40) },
  // maine.gov/revenue: Form 1040ES-ME
  [JurisdictionEnum.MAINE.name]: {
    standardDeduction: federalStandardDeduction,
  },
  // mgaleg.maryland.gov: 2026 fiscal note for H.B. 707
  [JurisdictionEnum.MARYLAND.name]: {
    deduction: eachPerson65(1000),
    credit: ({ income, filingStatus, people65 }) => {
      const isHeadOfHousehold =
        filingStatus === FilingStatusEnum.HEAD_OF_HOUSEHOLD.name;
      const isJoint =
        filingStatus === FilingStatusEnum.MARRIED_FILING_JOINTLY.name;
      if (people65 === 0) return 0;
      if (income > (isJoint || isHeadOfHousehold ? 150000 : 100000)) return 0;
      return people65 === 2 || isHeadOfHousehold ? 1750 : 1000;
    },
  },
  // mass.gov/dor: personal income tax exemptions
  [JurisdictionEnum.MASSACHUSETTS.name]: { deduction: eachPerson65(700) },
  // revenue.state.mn.us: inflation-adjusted amounts
  [JurisdictionEnum.MINNESOTA.name]: {
    standardDeduction: byFilingStatus(byStatus(2000, 1600, 1600, 2000)),
  },
  // dor.ms.gov: general information
  [JurisdictionEnum.MISSISSIPPI.name]: { deduction: eachPerson65(1500) },
  // revisor.mo.gov: RSMo 143.131
  [JurisdictionEnum.MISSOURI.name]: {
    standardDeduction: federalStandardDeduction,
  },
  // revenue.mt.gov: starts from federal taxable income, and Publication 1 (2026)
  [JurisdictionEnum.MONTANA.name]: {
    standardDeduction: federalStandardDeduction,
    deduction: (context) =>
      5660 * context.people65 + calculateSeniorDeduction(context),
  },
  // revenue.nebraska.gov: Form 1040N-ES
  [JurisdictionEnum.NEBRASKA.name]: {
    standardDeduction: byFilingStatus(byStatus(2050, 1700, 1700, 2050)),
  },
  // nj.gov/treasury: NJ-1040 instructions, line 7
  [JurisdictionEnum.NEW_JERSEY.name]: { deduction: eachPerson65(1000) },
  [JurisdictionEnum.NEW_MEXICO.name]: {
    standardDeduction: federalStandardDeduction,
    deduction: ({ income, filingStatus, people65 }) => {
      const { start, step } = NEW_MEXICO[filingStatus];
      const steps = Math.max(0, Math.ceil((income - start) / step));
      return people65 * Math.max(0, 8000 - 1000 * steps);
    },
  },
  // tax.nd.gov: starts from federal taxable income
  [JurisdictionEnum.NORTH_DAKOTA.name]: federal,
  // tax.ohio.gov: senior citizen credit, one per return
  [JurisdictionEnum.OHIO.name]: {
    credit: ({ people65, taxableIncome }) =>
      people65 > 0 && taxableIncome < 100000 ? 50 : 0,
  },
  // oklahoma.gov/tax: Form 511 packet
  [JurisdictionEnum.OKLAHOMA.name]: {
    deduction: ({ income, filingStatus, people65 }) =>
      income > OKLAHOMA_MAX_INCOME[filingStatus] ? 0 : 1000 * people65,
  },
  // oregon.gov/dor: Form OR-40 instructions
  [JurisdictionEnum.OREGON.name]: {
    standardDeduction: byFilingStatus(byStatus(1200, 1000, 1000, 1200)),
  },
  // dor.sc.gov: Revenue Ruling 22-11. Any kind of income.
  [JurisdictionEnum.SOUTH_CAROLINA.name]: { deduction: eachPerson65(15000) },
  // incometax.utah.gov: the credit is a share of the federal standard deduction
  [JurisdictionEnum.UTAH.name]: {
    standardDeduction: federalStandardDeduction,
  },
  // tax.vermont.gov: 2025 IN-111 instructions, the latest published
  [JurisdictionEnum.VERMONT.name]: { standardDeduction: () => 1250 },
  // tax.virginia.gov: Form 760 instructions. The $12,000 shrinks by a dollar for
  // each dollar of income over the limit, once per return.
  [JurisdictionEnum.VIRGINIA.name]: {
    deduction: ({ income, filingStatus, people65 }) => {
      const isMarried =
        filingStatus === FilingStatusEnum.MARRIED_FILING_JOINTLY.name ||
        isSeparate(filingStatus);
      const over = Math.max(0, income - (isMarried ? 75000 : 50000));
      return 800 * people65 + Math.max(0, 12000 * people65 - over);
    },
  },
  // code.wvlegislature.gov: W. Va. Code 11-21-12. Any kind of income.
  [JurisdictionEnum.WEST_VIRGINIA.name]: { deduction: eachPerson65(8000) },
  // revenue.wi.gov: 2026 Form 1 instructions
  [JurisdictionEnum.WISCONSIN.name]: { deduction: eachPerson65(250) },
};

// Only what changed. Federal amounts follow the year on their own.
const STATE_SENIOR_RULES_2027 = {
  ...STATE_SENIOR_RULES_2026,
  // H.B. 463 of 2026
  [JurisdictionEnum.GEORGIA.name]: georgia(70000),
  [JurisdictionEnum.MINNESOTA.name]: {
    standardDeduction: byFilingStatus(byStatus(2100, 1650, 1650, 2100)),
  },
  [JurisdictionEnum.NEBRASKA.name]: {
    standardDeduction: byFilingStatus(byStatus(2150, 1750, 1750, 2150)),
  },
};

/** By tax year, then state. */
export const STATE_SENIOR_RULES = {
  2026: STATE_SENIOR_RULES_2026,
  2027: STATE_SENIOR_RULES_2027,
};
