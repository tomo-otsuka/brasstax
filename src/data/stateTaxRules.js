import {
  byStatus,
  FilingStatusEnum,
  JurisdictionEnum,
  MEDICARE_RATE,
  SOCIAL_SECURITY_RATE,
  SOCIAL_SECURITY_WAGE_BASE_LIMIT,
} from "../constants";

/**
 * State income tax rules that brackets and a flat standard deduction
 * (see `stateTaxData.js`) can't express. These are for people under 65
 * with no dependents; `stateSeniorRules.js` has what changes at 65. Gains are assumed to be on ordinary investments such as
 * stocks, not on farms, small businesses or in-state property.
 *
 * Each state may set any of these. They take the taxpayer's context,
 * `{ taxYear, filingStatus, people, spouses, income, ordinaryIncome,
 * shortTermCapitalGains, longTermCapitalGains, federalTax }`, where `income`
 * is the total before deductions (roughly adjusted gross income) and `spouses`
 * lists each spouse's own incomes on a joint return, or is null if unknown:
 * - `standardDeduction(amount, context)`: the deduction after any phase-out
 *   (`calculateDeduction` gives this one and `maxDeduction` only the tax year,
 *   filing status, people, spouses, income and ordinary income)
 * - `maxDeduction(context)`: limit on the standard or itemized deduction
 * - `exemption(context)`: personal exemptions, taken with either deduction type
 * - `federalTaxDeduction(context)`: deductible part of the federal income tax
 * - `longTermExclusion(context)` / `shortTermExclusion(context)`: untaxed gains
 * - `deductionIsCredit`: the deduction is not subtracted from income, because
 *   `adjustTax` turns it into a credit
 * - `separateOnSameReturn`: couples who file jointly with the IRS can work out
 *   this tax as if they filed separately, so they owe the lower of the two
 * - `adjustTax(tax, context)`: credits, recapture and surtaxes, applied to the
 *   bracket tax. Its context adds `taxableIncome` (total), the taxable
 *   `taxableShortTerm` and `taxableLongTerm` in it, the `deduction` and
 *   `taxOn(income, filingStatus)`, the bracket tax on another income, by
 *   default with the same filing status.
 *
 * Phase-outs that move in small steps ($500 to $10,000 of income) are spread
 * evenly, so results can differ from a return by part of one step.
 */

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/** Share of the way `income` is from `start` to `start + width`, 0 to 1. */
const phaseShare = (income, start, width) =>
  clamp((income - start) / width, 0, 1);

/** Value of the last `[start, value]` row whose start is below `income`. */
const stepValue = (income, rows) =>
  rows.reduce(
    (value, [start, next]) => (income > start ? next : value),
    rows[0][1],
  );

const perPerson =
  (amount) =>
  ({ people }) =>
    amount * people;

const fixed =
  (amounts) =>
  ({ filingStatus }) =>
    amounts[filingStatus];

const excludeLongTerm =
  (rate) =>
  ({ longTermCapitalGains }) =>
    longTermCapitalGains * rate;

const creditPerPerson =
  (amount) =>
  (tax, { people }) =>
    tax - amount * people;

/** Each earner's Social Security and Medicare tax, up to `max` apiece. */
const federalPayrollTax = (
  { taxYear, spouses, ordinaryIncome },
  max = Infinity,
) =>
  (spouses || [{ ordinaryIncome }]).reduce(
    (total, { ordinaryIncome: wages }) =>
      total +
      Math.min(
        max,
        wages * MEDICARE_RATE +
          Math.min(wages, SOCIAL_SECURITY_WAGE_BASE_LIMIT[taxYear]) *
            SOCIAL_SECURITY_RATE,
      ),
    0,
  );

const lowerWages = (spouses) =>
  spouses ? Math.min(...spouses.map((spouse) => spouse.ordinaryIncome)) : 0;

/**
 * Each spouse's total income, adding up to the couple's `income`. Capital losses
 * over the yearly limit don't count, so they are added back to whoever had them.
 */
const spouseIncomes = ({ spouses, income }) => {
  const rows = spouses.map((spouse) => {
    const gains = spouse.shortTermCapitalGains + spouse.longTermCapitalGains;
    return {
      total: spouse.ordinaryIncome + gains,
      loss: Math.max(0, -gains),
    };
  });
  const losses = rows.reduce((sum, { loss }) => sum + loss, 0);
  if (losses === 0) return rows.map(({ total }) => total);
  const unusedLoss = income - rows.reduce((sum, { total }) => sum + total, 0);
  return rows.map(({ total, loss }) => total + (unusedLoss * loss) / losses);
};

/**
 * Tax on a combined return, where each spouse's income is taxed on its own but
 * they can divide the deductions between them. The brackets are graduated, so
 * the closer to an even split, the lower the tax.
 */
const combinedReturnTax = (tax, context) => {
  const { spouses, income, taxableIncome, taxOn } = context;
  if (!spouses) return tax;
  const [own] = spouseIncomes(context);
  const deductions = income - taxableIncome;
  const share = clamp(
    taxableIncome / 2,
    clamp(own - deductions, 0, taxableIncome),
    clamp(own, 0, taxableIncome),
  );
  return Math.min(tax, taxOn(share) + taxOn(taxableIncome - share));
};

const ALABAMA_DEDUCTION = byStatus(
  { reduction: 25 / 500, start: 25500, min: 2500 },
  { reduction: 175 / 500, start: 25500, min: 5000 },
  { reduction: 88 / 250, start: 12750, min: 2500 },
  { reduction: 135 / 500, start: 25500, min: 2500 },
);

const ARKANSAS_HIGH_INCOME = 97500;
const ARKANSAS_CREDIT = byStatus(29, 58, 29, 58);

// 2026 starts are the 2025 amounts indexed by the same 3.4% as the brackets.
const CALIFORNIA_CREDIT_PHASEOUT = byStatus(
  { start: 260800, per: 2500 },
  { start: 521600, per: 2500 },
  { start: 260800, per: 1250 },
  { start: 391200, per: 2500 },
);

// ftb.ca.gov: 2026 exemption credit of $158 a person, reduced by $6 for each
// $2,500 of income over the start.
export const californiaCredit = ({ income, filingStatus }) => {
  const { start, per } = CALIFORNIA_CREDIT_PHASEOUT[filingStatus];
  return Math.max(0, 158 - (6 * Math.max(0, income - start)) / per);
};

// Personal credit: starts of the 75%, 70%, 30%, 14% and 9% rows of Table E.
// Rows after the 70%, 30%, 14% and 9% ones follow every $500.
const connecticutCredits = ([full, second, third, fourth, fifth]) => [
  [0, 0.75],
  [full, 0.75],
  ...[0.7, 0.65, 0.6, 0.55, 0.5, 0.45, 0.4, 0.35].map((rate, i) => [
    second + 500 * i,
    rate,
  ]),
  ...[0.3, 0.25, 0.2, 0.15].map((rate, i) => [third + 500 * i, rate]),
  ...[0.14, 0.13, 0.12, 0.11, 0.1].map((rate, i) => [fourth + 500 * i, rate]),
  ...[0.09, 0.08, 0.07, 0.06, 0.05, 0.04, 0.03, 0.02, 0.01, 0].map(
    (rate, i) => [fifth + 500 * i, rate],
  ),
];

// `addBacks` rows are [income start, amount per dollar over it, maximum]: the
// 2% rate phase-out (Table C) and the three tax recaptures (Table D).
const CONNECTICUT = byStatus(
  {
    exemption: 15000,
    exemptionStart: 30000,
    credits: connecticutCredits([15000, 18800, 25000, 31300, 60000]),
    addBacks: [
      [56500, 25 / 5000, 250],
      [105000, 25 / 5000, 250],
      [200000, 90 / 5000, 2700],
      [500000, 50 / 5000, 450],
    ],
  },
  {
    exemption: 24000,
    exemptionStart: 48000,
    credits: connecticutCredits([24000, 30000, 40000, 50000, 96000]),
    addBacks: [
      [100500, 50 / 5000, 500],
      [210000, 50 / 10000, 500],
      [400000, 180 / 10000, 5400],
      [1000000, 100 / 10000, 900],
    ],
  },
  {
    exemption: 12000,
    exemptionStart: 24000,
    credits: connecticutCredits([12000, 15000, 20000, 25000, 48000]),
    addBacks: [
      [50250, 25 / 2500, 250],
      [105000, 25 / 5000, 250],
      [200000, 90 / 5000, 2700],
      [500000, 50 / 5000, 450],
    ],
  },
  {
    exemption: 19000,
    exemptionStart: 38000,
    credits: connecticutCredits([19000, 24000, 34000, 44000, 74000]),
    addBacks: [
      [78500, 40 / 4000, 400],
      [168000, 40 / 8000, 400],
      [320000, 140 / 8000, 4200],
      [800000, 80 / 8000, 720],
    ],
  },
);

// tax.hawaii.gov: Form N-11 instructions. Tax on long-term gains is capped at
// 7.25%, so they are taxed at regular rates up to the top of the 7.2% bracket.
const hawaii = (topOf72Bracket) => ({
  exemption: perPerson(1144),
  adjustTax: (tax, { taxableIncome, taxableLongTerm, filingStatus, taxOn }) => {
    const atRegularRates = Math.max(
      taxableIncome - taxableLongTerm,
      Math.min(taxableIncome, topOf72Bracket[filingStatus]),
    );
    return Math.min(
      tax,
      taxOn(atRegularRates) + 0.0725 * (taxableIncome - atRegularRates),
    );
  },
});

// tax.illinois.gov: no exemption above $250,000 ($500,000 joint).
const illinois = (exemption) => ({
  exemption: ({ income, people }) =>
    income > 250000 * people ? 0 : exemption * people,
});

const IOWA_CREDIT = byStatus(40, 80, 40, 80);

// maine.gov/revenue: rate schedules. The deduction and exemption phase out
// separately, over `[start, width]`; the 2% surcharge is in the brackets.
const maine = (exemption, phaseouts) => ({
  standardDeduction: (amount, { income, filingStatus }) =>
    amount * (1 - phaseShare(income, ...phaseouts[filingStatus].deduction)),
  exemption: ({ income, people, filingStatus }) =>
    exemption *
    people *
    (1 - phaseShare(income, ...phaseouts[filingStatus].exemption)),
});
const MAINE_PHASEOUTS_2026 = byStatus(
  { deduction: [102250, 75000], exemption: [341000, 125000] },
  { deduction: [204550, 150000], exemption: [409150, 125000] },
  { deduction: [102250, 75000], exemption: [204575, 62500] },
  { deduction: [153400, 112500], exemption: [375050, 125000] },
);
// The single and joint deduction starts are published (2027 withholding
// tables). The rest are the 2026 amounts raised by the same 3.1%.
const MAINE_PHASEOUTS_2027 = byStatus(
  { deduction: [105400, 75000], exemption: [351500, 125000] },
  { deduction: [210850, 150000], exemption: [421750, 125000] },
  { deduction: [105400, 75000], exemption: [210875, 62500] },
  { deduction: [158100, 112500], exemption: [386600, 125000] },
);

const MARYLAND_EXEMPTION_STEPS = (starts) => [
  [0, 3200],
  [starts[0], 1600],
  [starts[1], 800],
  [starts[2], 0],
];
const MARYLAND_SINGLE = MARYLAND_EXEMPTION_STEPS([100000, 125000, 150000]);
const MARYLAND_JOINT = MARYLAND_EXEMPTION_STEPS([150000, 175000, 200000]);
const MARYLAND_EXEMPTIONS = byStatus(
  MARYLAND_SINGLE,
  MARYLAND_JOINT,
  MARYLAND_SINGLE,
  MARYLAND_JOINT,
);

const MASSACHUSETTS_EXEMPTION = byStatus(4400, 8800, 4400, 6800);

// revenue.state.mn.us: standard deduction limits, and a 1% tax on net investment
// income over $1 million. The marriage credit (Schedule M1MA) gives back what a
// two-earner couple would save on single rates.
const minnesota = ({ deductionLimits, highIncome, marriageCredit }) => ({
  standardDeduction: (amount, { income, filingStatus }) => {
    const [low, high] = deductionLimits[filingStatus];
    const most = 0.8 * amount;
    const reduction =
      0.03 * clamp(income - low, 0, high - low) +
      0.1 * Math.max(0, income - high);
    return amount - (income > highIncome ? most : Math.min(most, reduction));
  },
  adjustTax: (tax, context) => {
    const { shortTermCapitalGains, longTermCapitalGains } = context;
    const gains = shortTermCapitalGains + longTermCapitalGains;
    return (
      tax -
      minnesotaMarriageCredit(tax, context, marriageCredit) +
      0.01 * Math.max(0, gains - 1000000)
    );
  },
});
const minnesotaMarriageCredit = (
  tax,
  { spouses, taxableIncome, taxOn },
  { minWages, minTaxable, halfJointDeduction, max },
) => {
  const lower = lowerWages(spouses);
  if (lower < minWages || taxableIncome < minTaxable) return 0;
  const lowerTaxable = lower - halfJointDeduction;
  if (taxableIncome <= lowerTaxable) return 0;
  const single = FilingStatusEnum.SINGLE.name;
  const asSingles =
    taxOn(lowerTaxable, single) + taxOn(taxableIncome - lowerTaxable, single);
  return clamp(tax - asSingles, 0, max);
};
const MINNESOTA_2026 = {
  deductionLimits: byStatus(
    [244400, 337800],
    [244400, 337800],
    [122200, 168900],
    [244400, 337800],
  ),
  highIncome: 1107750,
  marriageCredit: {
    minWages: 31000,
    minTaxable: 49000,
    halfJointDeduction: 15300,
    max: 1894,
  },
};
const MINNESOTA_2027 = {
  deductionLimits: byStatus(
    [252350, 348750],
    [252350, 348750],
    [126175, 174375],
    [252350, 348750],
  ),
  highIncome: 1143700,
  // Schedule M1MA for 2027 is not out. The maximum is the most the brackets can
  // give, which is how the 2026 one works out. The two minimums are from 2026.
  marriageCredit: {
    minWages: 31000,
    minTaxable: 49000,
    halfJointDeduction: 15800,
    max: 1955,
  },
};

const MISSOURI_FEDERAL_TAX_SHARE = [
  [0, 0.35],
  [25000, 0.25],
  [50000, 0.15],
  [100000, 0.05],
  [125000, 0],
];

// revenue.mt.gov: Publication 1. Long-term gains sit on top of other income and
// are taxed at 3%, then 4.1% above the threshold.
const montana = (gainsThreshold) => ({
  adjustTax: (tax, { taxableIncome, taxableLongTerm, filingStatus, taxOn }) => {
    const other = taxableIncome - taxableLongTerm;
    const atLowRate = clamp(
      gainsThreshold[filingStatus] - other,
      0,
      taxableLongTerm,
    );
    return (
      taxOn(other) + 0.03 * atLowRate + 0.041 * (taxableLongTerm - atLowRate)
    );
  },
});

const NEW_MEXICO_EXEMPTION = byStatus(
  { start: 20000, rate: 0.15, limit: 36667 },
  { start: 30000, rate: 0.1, limit: 55000 },
  { start: 15000, rate: 0.2, limit: 27500 },
  { start: 30000, rate: 0.1, limit: 55000 },
);

// The recapture that takes back the benefit of New York's lower brackets
// starts at this income and phases in over the next $50,000.
const NEW_YORK_RECAPTURE_START = 107650;
const NEW_YORK_RECAPTURE_WIDTH = 50000;
const NEW_YORK_FLAT_TAX_INCOME = 25000000;

const OHIO_EXEMPTION_STEPS = [
  [0, 2400],
  [40000, 2150],
  [80000, 1900],
  [499999, 0],
];

const OHIO_JOINT_CREDIT_STEPS = [
  [0, 0.2],
  [25000, 0.15],
  [50000, 0.1],
  [75000, 0.05],
];
const ohioExemption = ({ income, people }) =>
  people * stepValue(income, OHIO_EXEMPTION_STEPS);

const OREGON_FEDERAL_TAX_CAP = (cap, start, step) =>
  [1, 0.8, 0.6, 0.4, 0.2, 0].map((share, i) => [
    i === 0 ? 0 : start + step * (i - 1) - 1,
    cap * share,
  ]);
const OREGON_CREDIT_LIMIT = byStatus(100000, 200000, 100000, 200000);
// oregon.gov/dor: withholding formulas (federal tax subtraction, up to
// `maxFederalTax`) and OR-40 instructions (exemption credit).
const oregon = ({ maxFederalTax, credit }) => {
  const caps = byStatus(
    OREGON_FEDERAL_TAX_CAP(maxFederalTax, 125000, 5000),
    OREGON_FEDERAL_TAX_CAP(maxFederalTax, 250000, 10000),
    OREGON_FEDERAL_TAX_CAP(maxFederalTax / 2, 125000, 5000),
    OREGON_FEDERAL_TAX_CAP(maxFederalTax, 250000, 10000),
  );
  return {
    federalTaxDeduction: ({ federalTax, income, filingStatus }) =>
      Math.min(federalTax, stepValue(income, caps[filingStatus])),
    adjustTax: (tax, { income, people, filingStatus }) =>
      tax - (income <= OREGON_CREDIT_LIMIT[filingStatus] ? credit * people : 0),
  };
};

// tax.ri.gov: inflation-adjusted amounts. The deduction and exemptions shrink by
// 20% for each `step` of income over `start`.
const rhodeIsland = ({ exemption, start, step }) => {
  const share = ({ income }) =>
    1 - clamp(Math.ceil((income - start) / step) * 0.2, 0, 1);
  return {
    standardDeduction: (amount, context) => amount * share(context),
    exemption: (context) => exemption * context.people * share(context),
  };
};

const SOUTH_CAROLINA_PHASEOUT = byStatus(
  [40000, 55000],
  [80000, 110000],
  [40000, 55000],
  [60000, 82500],
);

const UTAH_CREDIT_PHASEOUT = byStatus(18696, 37392, 18696, 28045);

const WISCONSIN_PHASEOUT = byStatus(
  [20120, 0.12],
  [29040, 0.19778],
  [13780, 0.19778],
  [20120, 0.22515],
);
const WISCONSIN_SINGLE_DEDUCTION = 13960;

const STATE_TAX_RULES_2026 = {
  // revenue.alabama.gov: Form 40 instructions (standard deduction chart).
  // Federal income tax is deductible in full. Social Security and Medicare tax
  // can be itemized, which beats the standard deduction at most incomes.
  [JurisdictionEnum.ALABAMA.name]: {
    standardDeduction: (amount, context) => {
      const { income, filingStatus } = context;
      const { reduction, start, min } = ALABAMA_DEDUCTION[filingStatus];
      return Math.max(
        min,
        amount - reduction * Math.max(0, income - start),
        federalPayrollTax(context),
      );
    },
    exemption: fixed(byStatus(1500, 3000, 1500, 3000)),
    federalTaxDeduction: ({ federalTax }) => federalTax,
  },
  // Ariz. Rev. Stat. 43-1022: 25% of long-term gains are subtracted.
  [JurisdictionEnum.ARIZONA.name]: { longTermExclusion: excludeLongTerm(0.25) },
  // dfa.arkansas.gov: AR1000F instructions. Half of long-term gains, and all
  // gains over $10 million, are exempt. Incomes over $97,500 use a second
  // table, whose adjustment fades out over the next $2,900.
  [JurisdictionEnum.ARKANSAS.name]: {
    longTermExclusion: ({ longTermCapitalGains }) =>
      longTermCapitalGains - 0.5 * Math.min(longTermCapitalGains, 10000000),
    separateOnSameReturn: true,
    adjustTax: (tax, { taxableIncome, filingStatus }) => {
      const over = taxableIncome - ARKANSAS_HIGH_INCOME;
      const total =
        over > 0
          ? 0.02 * 4800 +
            0.037 * (taxableIncome - 4800) -
            Math.max(0, 290 - over / 10)
          : tax;
      return total - ARKANSAS_CREDIT[filingStatus];
    },
  },
  [JurisdictionEnum.CALIFORNIA.name]: {
    adjustTax: (tax, context) =>
      tax - context.people * californiaCredit(context),
  },
  // tax.colorado.gov: from 2026, federal deductions over this limit are added
  // back when income is $300,000 or more (Proposition MM).
  [JurisdictionEnum.COLORADO.name]: {
    maxDeduction: ({ income, people }) =>
      income >= 300000 ? 1000 * people : Infinity,
  },
  // portal.ct.gov/drs: TPG-211 (2026), Tables A, C, D and E.
  [JurisdictionEnum.CONNECTICUT.name]: {
    exemption: ({ income, filingStatus }) => {
      const { exemption, exemptionStart } = CONNECTICUT[filingStatus];
      return Math.max(0, exemption - Math.max(0, income - exemptionStart));
    },
    adjustTax: (tax, { income, filingStatus }) => {
      const { addBacks, credits } = CONNECTICUT[filingStatus];
      const total = addBacks.reduce(
        (sum, [start, rate, max]) =>
          sum + clamp((income - start) * rate, 0, max),
        tax,
      );
      return total * (1 - stepValue(income, credits));
    },
  },
  // revenue.delaware.gov: personal credit, and PIT-RES filing status 4.
  [JurisdictionEnum.DELAWARE.name]: {
    separateOnSameReturn: true,
    adjustTax: creditPerPerson(110),
  },
  // otr.cfo.dc.gov: Schedule S, Calculation J.
  [JurisdictionEnum.DISTRICT_OF_COLUMBIA.name]: {
    adjustTax: combinedReturnTax,
  },
  [JurisdictionEnum.HAWAII.name]: hawaii(byStatus(48000, 96000, 48000, 72000)),
  // tax.idaho.gov: grocery credit.
  [JurisdictionEnum.IDAHO.name]: { adjustTax: creditPerPerson(155) },
  [JurisdictionEnum.ILLINOIS.name]: illinois(2925),
  [JurisdictionEnum.INDIANA.name]: { exemption: perPerson(1000) },
  // revenue.iowa.gov: personal exemption credit, doubled for heads of household.
  [JurisdictionEnum.IOWA.name]: {
    adjustTax: (tax, { filingStatus }) => tax - IOWA_CREDIT[filingStatus],
  },
  // ksrevenue.gov: K-40 instructions; heads of household add $2,320.
  [JurisdictionEnum.KANSAS.name]: {
    exemption: fixed(byStatus(9160, 18320, 9160, 11480)),
  },
  // revenue.ky.gov: Form 740 filing status 2, with a deduction for each spouse.
  [JurisdictionEnum.KENTUCKY.name]: { separateOnSameReturn: true },
  [JurisdictionEnum.MAINE.name]: maine(5300, MAINE_PHASEOUTS_2026),
  // marylandcomptroller.gov: Form 502 instructions and Technical Bulletin 58
  // (2% on net capital gains when income is over $350,000). Couples with two
  // incomes subtract up to $1,200.
  [JurisdictionEnum.MARYLAND.name]: {
    exemption: (context) => {
      const { income, people, spouses, filingStatus } = context;
      return (
        people * stepValue(income, MARYLAND_EXEMPTIONS[filingStatus]) +
        (spouses ? clamp(Math.min(...spouseIncomes(context)), 0, 1200) : 0)
      );
    },
    adjustTax: (tax, { income, longTermCapitalGains }) =>
      tax + (income > 350000 ? 0.02 * longTermCapitalGains : 0),
  },
  // mass.gov/dor: short-term gains are taxed at 8.5% instead of 5%, and up to
  // $2,000 a person of Social Security and Medicare tax is deductible.
  [JurisdictionEnum.MASSACHUSETTS.name]: {
    exemption: (context) =>
      MASSACHUSETTS_EXEMPTION[context.filingStatus] +
      federalPayrollTax(context, 2000),
    adjustTax: (tax, { taxableShortTerm }) => tax + 0.035 * taxableShortTerm,
  },
  [JurisdictionEnum.MICHIGAN.name]: { exemption: perPerson(5900) },
  [JurisdictionEnum.MINNESOTA.name]: minnesota(MINNESOTA_2026),
  // dor.ms.gov: Form 80-100 instructions (combined returns).
  [JurisdictionEnum.MISSISSIPPI.name]: {
    exemption: fixed(byStatus(6000, 12000, 6000, 8000)),
    adjustTax: combinedReturnTax,
  },
  // dor.mo.gov: MO-1040ES (2026). Capital gains are exempt, and part of the
  // federal income tax is deductible. Joint filers split their taxable income
  // by each one's share of income, and each part is taxed on its own.
  [JurisdictionEnum.MISSOURI.name]: {
    longTermExclusion: excludeLongTerm(1),
    shortTermExclusion: ({ shortTermCapitalGains }) => shortTermCapitalGains,
    exemption: fixed(byStatus(0, 0, 0, 1400)),
    federalTaxDeduction: ({ federalTax, ordinaryIncome, people }) =>
      Math.min(
        5000 * people,
        federalTax * stepValue(ordinaryIncome, MISSOURI_FEDERAL_TAX_SHARE),
      ),
    adjustTax: (tax, { spouses, taxableIncome, taxOn }) => {
      const wages = spouses?.map((spouse) => spouse.ordinaryIncome) || [];
      const total = wages.reduce((sum, amount) => sum + amount, 0);
      if (total === 0) return tax;
      return wages.reduce(
        (sum, amount) => sum + taxOn((taxableIncome * amount) / total),
        0,
      );
    },
  },
  [JurisdictionEnum.MONTANA.name]: montana(
    byStatus(47500, 95000, 47500, 71250),
  ),
  // revenue.nebraska.gov: 2026 personal exemption credit.
  [JurisdictionEnum.NEBRASKA.name]: { adjustTax: creditPerPerson(176) },
  [JurisdictionEnum.NEW_JERSEY.name]: { exemption: perPerson(1000) },
  // tax.newmexico.gov: PIT-1 and PIT-ADJ instructions.
  [JurisdictionEnum.NEW_MEXICO.name]: {
    longTermExclusion: ({ longTermCapitalGains, filingStatus }) => {
      const isSeparate =
        filingStatus === FilingStatusEnum.MARRIED_FILING_SEPARATELY.name;
      return Math.min(2500, longTermCapitalGains) * (isSeparate ? 0.5 : 1);
    },
    exemption: ({ income, people, filingStatus }) => {
      const { start, rate, limit } = NEW_MEXICO_EXEMPTION[filingStatus];
      return income > limit
        ? 0
        : people * (2500 - rate * Math.max(0, income - start));
    },
  },
  // tax.ny.gov: IT-201 instructions, "Tax computation". Above $107,650 of
  // income, the savings from the brackets below the current one are taken back.
  [JurisdictionEnum.NEW_YORK.name]: {
    adjustTax: (tax, { income, taxableIncome, brackets, taxOn }) => {
      if (income > NEW_YORK_FLAT_TAX_INCOME) {
        return taxableIncome * brackets[0].rate;
      }
      if (income <= NEW_YORK_RECAPTURE_START) return tax;

      const bracketAt = (amount) =>
        brackets.findIndex(({ bracketStart }) => amount > bracketStart);
      const firstRow = bracketAt(NEW_YORK_RECAPTURE_START + 1);
      const { bracketStart: firstStart, rate: firstRate } = brackets[firstRow];
      // Benefit of the lower brackets if all income were taxed at `rate`.
      const benefit = (amount, rate) => amount * rate - taxOn(amount);
      const phaseIn = (start) =>
        phaseShare(
          income,
          Math.max(start, NEW_YORK_RECAPTURE_START),
          NEW_YORK_RECAPTURE_WIDTH,
        );

      const row = bracketAt(taxableIncome);
      if (row === -1 || row >= firstRow) {
        const amount = Math.min(taxableIncome, firstStart);
        return tax + phaseIn(0) * benefit(amount, firstRate);
      }
      const { bracketStart, rate } = brackets[row];
      const base = benefit(bracketStart, brackets[row + 1].rate);
      return (
        tax +
        base +
        phaseIn(bracketStart) * (benefit(bracketStart, rate) - base)
      );
    },
  },
  // tax.nd.gov: Form ND-1 instructions.
  [JurisdictionEnum.NORTH_DAKOTA.name]: {
    longTermExclusion: excludeLongTerm(0.4),
  },
  // tax.ohio.gov: 2026 IT 1040 booklet. Tax over $26,050 starts at $332. Joint
  // filing credit: Ohio Rev. Code 5747.05(E).
  [JurisdictionEnum.OHIO.name]: {
    exemption: ohioExemption,
    adjustTax: (tax, context) => {
      const { taxableIncome, people, spouses, income } = context;
      const afterCredits = Math.max(
        0,
        (taxableIncome > 26050 ? tax + 332 : 0) -
          (taxableIncome <= 30000 ? 20 * people : 0),
      );
      const getsJointCredit = lowerWages(spouses) >= 500 && income < 500000;
      const creditRate = stepValue(
        income - ohioExemption(context),
        OHIO_JOINT_CREDIT_STEPS,
      );
      return (
        afterCredits -
        (getsJointCredit ? Math.min(650, creditRate * afterCredits) : 0)
      );
    },
  },
  [JurisdictionEnum.OKLAHOMA.name]: { exemption: perPerson(1000) },
  [JurisdictionEnum.OREGON.name]: oregon({ maxFederalTax: 8750, credit: 263 }),
  [JurisdictionEnum.RHODE_ISLAND.name]: rhodeIsland({
    exemption: 5250,
    start: 261000,
    step: 7450,
  }),
  // scstatehouse.gov: H.4216 (2026) replaced the federal standard deduction
  // with one that phases out by income. 44% of long-term gains are deducted.
  // Section 12-6-3330: credit of 0.7% of the lower earner's wages, up to $350.
  [JurisdictionEnum.SOUTH_CAROLINA.name]: {
    standardDeduction: (amount, { income, filingStatus }) =>
      amount *
      (1 - phaseShare(income, ...SOUTH_CAROLINA_PHASEOUT[filingStatus])),
    longTermExclusion: excludeLongTerm(0.44),
    adjustTax: (tax, { spouses }) =>
      tax - 0.007 * Math.min(50000, lowerWages(spouses)),
  },
  // le.utah.gov: Utah Code 59-10-1018, the taxpayer tax credit.
  [JurisdictionEnum.UTAH.name]: {
    deductionIsCredit: true,
    adjustTax: (tax, { taxableIncome, deduction, filingStatus }) =>
      tax -
      Math.max(
        0,
        0.06 * deduction -
          0.013 *
            Math.max(0, taxableIncome - UTAH_CREDIT_PHASEOUT[filingStatus]),
      ),
  },
  // tax.vermont.gov: IN-111 and IN-153 instructions. Up to $5,000 of long-term
  // gains is excluded.
  [JurisdictionEnum.VERMONT.name]: {
    exemption: perPerson(5400),
    longTermExclusion: ({ longTermCapitalGains }) =>
      Math.min(5000, longTermCapitalGains),
  },
  // tax.virginia.gov: Form 760 instructions. The spouse tax adjustment, up to
  // $259, taxes the lower earner's share (at most half) on its own.
  [JurisdictionEnum.VIRGINIA.name]: {
    exemption: perPerson(930),
    adjustTax: (tax, context) => {
      const { spouses, taxableIncome, taxOn } = context;
      if (!spouses || taxableIncome <= 3000) return tax;
      const share = clamp(
        Math.min(...spouseIncomes(context)) - 930,
        0,
        taxableIncome / 2,
      );
      const separate = taxOn(share) + taxOn(taxableIncome - share);
      return tax - clamp(tax - separate, 0, 259);
    },
  },
  [JurisdictionEnum.WEST_VIRGINIA.name]: { exemption: perPerson(2000) },
  // revenue.wi.gov: 2026 Form 1-ES instructions. The standard deduction phases
  // out; heads of household get at least the single amount. The married couple
  // credit (Wis. Stat. 71.07(6)) is 3% of the lower earner's wages, up to $480.
  [JurisdictionEnum.WISCONSIN.name]: {
    standardDeduction: (amount, { income, filingStatus }) => {
      const reduced = (max, [start, rate]) =>
        Math.max(0, max - rate * Math.max(0, income - start));
      const own = reduced(amount, WISCONSIN_PHASEOUT[filingStatus]);
      return filingStatus === FilingStatusEnum.HEAD_OF_HOUSEHOLD.name
        ? Math.max(
            own,
            reduced(
              WISCONSIN_SINGLE_DEDUCTION,
              WISCONSIN_PHASEOUT[FilingStatusEnum.SINGLE.name],
            ),
          )
        : own;
    },
    exemption: perPerson(700),
    longTermExclusion: excludeLongTerm(0.3),
    adjustTax: (tax, { spouses }) =>
      tax - Math.min(480, 0.03 * lowerWages(spouses)),
  },
};

// Only what changed. See `STATES_AWAITING_FIGURES` for states that had not
// published their 2027 amounts.
const STATE_TAX_RULES_2027 = {
  ...STATE_TAX_RULES_2026,
  [JurisdictionEnum.HAWAII.name]: hawaii(
    byStatus(125000, 250000, 125000, 187500),
  ),
  [JurisdictionEnum.ILLINOIS.name]: illinois(3025),
  [JurisdictionEnum.MAINE.name]: maine(5450, MAINE_PHASEOUTS_2027),
  // michigan.gov/taxes: calendar year tax information
  [JurisdictionEnum.MICHIGAN.name]: { exemption: perPerson(6100) },
  [JurisdictionEnum.MINNESOTA.name]: minnesota(MINNESOTA_2027),
  [JurisdictionEnum.MONTANA.name]: montana(
    byStatus(65000, 130000, 65000, 97500),
  ),
  [JurisdictionEnum.NEBRASKA.name]: { adjustTax: creditPerPerson(181) },
  [JurisdictionEnum.OREGON.name]: oregon({ maxFederalTax: 9000, credit: 272 }),
  [JurisdictionEnum.RHODE_ISLAND.name]: rhodeIsland({
    exemption: 5400,
    start: 269550,
    step: 7700,
  }),
};

/** By tax year, then state. */
export const STATE_TAX_RULES = {
  2026: STATE_TAX_RULES_2026,
  2027: STATE_TAX_RULES_2027,
};
