import { JurisdictionEnum, TAX_YEAR } from "../constants";

/**
 * Estimated tax rules for individuals, checked against each tax agency's
 * forms or statutes in December 2026. A jurisdiction overrides these defaults:
 * - `currentYearShare` / `priorYearShare`: share of this year's or last year's
 *   tax that avoids an underpayment penalty
 * - `highIncome`: a larger `priorYearShare` when last year's AGI was over
 *   `agi` (`agiSeparate` if married filing separately), or null
 * - `minOwed`: roughly, no penalty applies when less than this is owed after
 *   withholding, or null; `minOwedSeparate` if married filing separately
 * - `cumulativeDue`: share of the year's payments due by each due date
 * - `dueDates`: by tax year, moved to the next business day when on a weekend
 *   or holiday
 * - `notRequired`: why nobody has to pay during the year
 * - `requiredOverIncome`: payments are only required above this income
 */
const DEFAULT_RULES = {
  currentYearShare: 0.9,
  priorYearShare: 1,
  highIncome: null,
  minOwed: null,
  cumulativeDue: [0.25, 0.5, 0.75, 1],
  dueDates: {
    2026: ["2026-04-15", "2026-06-15", "2026-09-15", "2027-01-15"],
    2027: ["2027-04-15", "2027-06-15", "2027-09-15", "2028-01-18"],
  },
};

const HIGH_INCOME = { agi: 150000, agiSeparate: 75000, share: 1.1 };

const RULES = {
  // irs.gov: Form 2210 instructions
  [JurisdictionEnum.FEDERAL.name]: { highIncome: HIGH_INCOME, minOwed: 1000 },
  // revenue.alabama.gov: Form 40ES
  [JurisdictionEnum.ALABAMA.name]: { highIncome: HIGH_INCOME, minOwed: 500 },
  // azleg.gov: A.R.S. 43-581
  [JurisdictionEnum.ARIZONA.name]: {
    requiredOverIncome: { single: 75000, joint: 150000 },
  },
  // dfa.arkansas.gov: AR1000ES, AR2210
  [JurisdictionEnum.ARKANSAS.name]: { minOwed: 1000 },
  // ftb.ca.gov: Form 540-ES. No prior-year option at $1 million of AGI.
  [JurisdictionEnum.CALIFORNIA.name]: {
    highIncome: HIGH_INCOME,
    minOwed: 500,
    minOwedSeparate: 250,
    cumulativeDue: [0.3, 0.7, 0.7, 1],
    priorYearMaxIncome: { default: 1000000, separate: 500000 },
  },
  // tax.colorado.gov: DR 0104EP
  [JurisdictionEnum.COLORADO.name]: {
    currentYearShare: 0.7,
    highIncome: HIGH_INCOME,
    minOwed: 1000,
  },
  // portal.ct.gov/drs: CT-1040ES
  [JurisdictionEnum.CONNECTICUT.name]: { minOwed: 1000 },
  // otr.cfo.dc.gov: D-40ES
  [JurisdictionEnum.DISTRICT_OF_COLUMBIA.name]: {
    priorYearShare: 1.1,
    minOwed: 100,
  },
  // revenue.delaware.gov: PIT-EST
  [JurisdictionEnum.DELAWARE.name]: {
    highIncome: HIGH_INCOME,
    minOwed: 800,
    dueDates: {
      2026: ["2026-04-30", "2026-06-15", "2026-09-15", "2027-01-15"],
      2027: ["2027-04-30", "2027-06-15", "2027-09-15", "2028-01-18"],
    },
  },
  // Ga. Code 48-7-120
  [JurisdictionEnum.GEORGIA.name]: { currentYearShare: 0.7 },
  // capitol.hawaii.gov: HRS 235-97. Due on the 20th.
  [JurisdictionEnum.HAWAII.name]: {
    currentYearShare: 0.6,
    minOwed: 500,
    dueDates: {
      2026: ["2026-04-20", "2026-06-22", "2026-09-21", "2027-01-20"],
      2027: ["2027-04-20", "2027-06-21", "2027-09-20", "2028-01-20"],
    },
  },
  // tax.idaho.gov
  [JurisdictionEnum.IDAHO.name]: { notRequired: "voluntary" },
  // tax.illinois.gov: IL-1040-ES
  [JurisdictionEnum.ILLINOIS.name]: { minOwed: 1000 },
  // in.gov/dor: Information Bulletin 3
  [JurisdictionEnum.INDIANA.name]: { highIncome: HIGH_INCOME, minOwed: 1000 },
  // revenue.iowa.gov: IA 1040ES, IA 2210
  [JurisdictionEnum.IOWA.name]: {
    highIncome: HIGH_INCOME,
    minOwed: 1000,
    dueDates: {
      2026: ["2026-04-30", "2026-06-30", "2026-09-30", "2027-02-01"],
      2027: ["2027-04-30", "2027-06-30", "2027-09-30", "2028-01-31"],
    },
  },
  // ksrevenue.gov: K-40ES
  [JurisdictionEnum.KANSAS.name]: { minOwed: 500 },
  // revenue.ky.gov: 740-ES
  [JurisdictionEnum.KENTUCKY.name]: { highIncome: HIGH_INCOME, minOwed: 500 },
  // legis.la.gov: R.S. 47:116 and 47:118
  [JurisdictionEnum.LOUISIANA.name]: { minOwed: 1000 },
  // legislature.maine.gov: 36 M.R.S. 5228
  [JurisdictionEnum.MAINE.name]: { minOwed: 1000 },
  // marylandcomptroller.gov: Tax Tip 54. 110% at any income.
  [JurisdictionEnum.MARYLAND.name]: { priorYearShare: 1.1, minOwed: 500 },
  // malegislature.gov: M.G.L. c. 62B, s. 14
  [JurisdictionEnum.MASSACHUSETTS.name]: {
    currentYearShare: 0.8,
    minOwed: 400,
  },
  // michigan.gov/taxes: MI-1040ES
  [JurisdictionEnum.MICHIGAN.name]: { highIncome: HIGH_INCOME, minOwed: 500 },
  // revisor.mn.gov: Minn. Stat. 289A.25. Same limit for every filing status.
  [JurisdictionEnum.MINNESOTA.name]: {
    highIncome: { ...HIGH_INCOME, agiSeparate: 150000 },
    minOwed: 500,
  },
  // dor.ms.gov: Form 80-320
  [JurisdictionEnum.MISSISSIPPI.name]: { currentYearShare: 0.8, minOwed: 200 },
  // dor.mo.gov: MO-2210
  [JurisdictionEnum.MISSOURI.name]: { minOwed: 500 },
  // MCA 15-30-2512
  [JurisdictionEnum.MONTANA.name]: { minOwed: 500 },
  // revenue.nebraska.gov: 1040N-ES
  [JurisdictionEnum.NEBRASKA.name]: { highIncome: HIGH_INCOME, minOwed: 500 },
  // N.J.S.A. 54A:9-6
  [JurisdictionEnum.NEW_JERSEY.name]: {
    currentYearShare: 0.8,
    highIncome: HIGH_INCOME,
    minOwed: 400,
  },
  // tax.newmexico.gov
  [JurisdictionEnum.NEW_MEXICO.name]: { minOwed: 1000 },
  // tax.ny.gov: IT-2105
  [JurisdictionEnum.NEW_YORK.name]: { highIncome: HIGH_INCOME, minOwed: 300 },
  // ncleg.gov: G.S. 105-163.15
  [JurisdictionEnum.NORTH_CAROLINA.name]: { minOwed: 1000 },
  // tax.nd.gov: ND-1ES
  [JurisdictionEnum.NORTH_DAKOTA.name]: { minOwed: 1000 },
  // codes.ohio.gov: ORC 5747.09
  [JurisdictionEnum.OHIO.name]: { minOwed: 500 },
  // oklahoma.gov/tax: OW-8-ES
  [JurisdictionEnum.OKLAHOMA.name]: { currentYearShare: 0.7, minOwed: 500 },
  // oregon.gov/dor: Publication OR-ESTIMATE
  [JurisdictionEnum.OREGON.name]: { minOwed: 1000 },
  // pa.gov: REV-413(I)
  [JurisdictionEnum.PENNSYLVANIA.name]: { minOwed: 430 },
  // tax.ri.gov: RI-2210
  [JurisdictionEnum.RHODE_ISLAND.name]: {
    currentYearShare: 0.8,
    minOwed: 250,
  },
  // dor.sc.gov: SC1040ES. Same limit for every filing status.
  [JurisdictionEnum.SOUTH_CAROLINA.name]: {
    highIncome: { ...HIGH_INCOME, agiSeparate: 150000 },
    minOwed: 100,
  },
  // incometax.utah.gov
  [JurisdictionEnum.UTAH.name]: { notRequired: "voluntary" },
  // tax.vermont.gov: IN-152 and 32 V.S.A. 5855
  [JurisdictionEnum.VERMONT.name]: { minOwed: 500 },
  // tax.virginia.gov: 760ES
  [JurisdictionEnum.VIRGINIA.name]: {
    minOwed: 1000,
    dueDates: {
      2026: ["2026-05-01", "2026-06-15", "2026-09-15", "2027-01-15"],
      2027: ["2027-05-03", "2027-06-15", "2027-09-15", "2028-01-18"],
    },
  },
  // dor.wa.gov: capital gains tax questions
  [JurisdictionEnum.WASHINGTON.name]: { notRequired: "gainsOnly" },
  // tax.wv.gov: IT-140ES
  [JurisdictionEnum.WEST_VIRGINIA.name]: { minOwed: 600 },
  // revenue.wi.gov: Form 1-ES
  [JurisdictionEnum.WISCONSIN.name]: { minOwed: 500 },
  ...Object.fromEntries(
    [
      JurisdictionEnum.ALASKA,
      JurisdictionEnum.FLORIDA,
      JurisdictionEnum.NEVADA,
      JurisdictionEnum.NEW_HAMPSHIRE,
      JurisdictionEnum.SOUTH_DAKOTA,
      JurisdictionEnum.TENNESSEE,
      JurisdictionEnum.TEXAS,
      JurisdictionEnum.WYOMING,
    ].map(({ name }) => [name, { notRequired: "noTax" }]),
  ),
};

/** A jurisdiction's rules, with only the due dates for `taxYear`. */
export function getEstimatedPaymentRules(jurisdiction, taxYear = TAX_YEAR) {
  const rules = { ...DEFAULT_RULES, ...RULES[jurisdiction] };
  return { ...rules, dueDates: rules.dueDates[taxYear] };
}

/**
 * States whose taxable income starts from the federal one, after the qualified
 * business income deduction, with nothing added back. Colorado adds it back over
 * an income limit (C.R.S. 39-22-104(3)(o)). Idaho has its own line for it (Form
 * 40). Montana tells filers to leave it out (Publication 1).
 */
export const STATES_WITH_QBI_DEDUCTION = new Set([
  JurisdictionEnum.COLORADO.name,
  JurisdictionEnum.IDAHO.name,
  JurisdictionEnum.IOWA.name,
  JurisdictionEnum.NORTH_DAKOTA.name,
]);
export const COLORADO_QBI_MAX_INCOME = { joint: 1000000, other: 500000 };

/**
 * States whose income tax doesn't allow the federal deduction for half of
 * self-employment tax. (Alabama and Massachusetts deduct payroll taxes in
 * their own way, see `stateTaxRules.js`.)
 */
export const STATES_WITHOUT_SELF_EMPLOYMENT_TAX_DEDUCTION = new Set([
  JurisdictionEnum.ALABAMA.name,
  JurisdictionEnum.ARKANSAS.name,
  JurisdictionEnum.MASSACHUSETTS.name,
  JurisdictionEnum.NEW_JERSEY.name,
  JurisdictionEnum.PENNSYLVANIA.name,
]);
