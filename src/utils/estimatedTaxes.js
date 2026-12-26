import {
  calculateAdditionalMedicareTax,
  calculateDeduction,
  calculateNetInvestmentIncomeTax,
  calculateTax,
  getMaxCapitalLossDeduction,
  netCapitalLosses,
  totalAfterCredits,
} from "../taxFunctions";
import {
  DeductionTypeEnum,
  FilingStatusEnum,
  JurisdictionEnum,
  TAX_YEAR,
  TAX_YEARS,
} from "../constants";
import {
  COLORADO_QBI_MAX_INCOME,
  getEstimatedPaymentRules,
  STATES_WITH_QBI_DEDUCTION,
  STATES_WITHOUT_SELF_EMPLOYMENT_TAX_DEDUCTION,
} from "../data/estimatedPaymentRules";
import { AGE_65_DEDUCTION, SENIOR_DEDUCTION } from "../data/federalTaxData";
import { calculateCityTax } from "./cityTax";
import {
  calculateQbiDeduction,
  calculateSelfEmploymentTax,
  selfEmploymentEarnings,
} from "./selfEmployment";

// Annualization factors for the four estimated-tax periods (Form 2210 Sch. AI):
// income through Mar 31, May 31, Aug 31 and Dec 31.
export const ANNUALIZATION_MULTIPLIERS = [4, 2.4, 1.5, 1];

const LAST_PERIOD = ANNUALIZATION_MULTIPLIERS.length - 1;

const isMfs = (filingStatus) =>
  filingStatus === FilingStatusEnum.MARRIED_FILING_SEPARATELY.name;
const isJoint = (filingStatus) =>
  filingStatus === FilingStatusEnum.MARRIED_FILING_JOINTLY.name;

const toIsoDate = (date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join("-");

/**
 * The tax year and income period (0-3) whose federal payment is due next on
 * `date`, as `{ taxYear, timePeriod }`. The last payment for a year is due in
 * January of the next one.
 */
export function nextPayment(date) {
  const today = toIsoDate(date);
  for (const taxYear of TAX_YEARS) {
    const { dueDates } = getEstimatedPaymentRules(
      JurisdictionEnum.FEDERAL.name,
      taxYear,
    );
    const timePeriod = dueDates.findIndex((dueDate) => today <= dueDate);
    if (timePeriod !== -1) return { taxYear, timePeriod };
  }
  return { taxYear: Math.max(...TAX_YEARS), timePeriod: LAST_PERIOD };
}

/**
 * Prior-year safe harbor: usually 100% of last year's tax, or 110% when last
 * year's AGI was high.
 */
export function priorYearSafeHarbor({
  jurisdiction = JurisdictionEnum.FEDERAL.name,
  priorYearAgi,
  priorYearTax,
  filingStatus,
}) {
  const { priorYearShare, highIncome } = getEstimatedPaymentRules(jurisdiction);
  if (!highIncome) return priorYearTax * priorYearShare;
  const threshold = isMfs(filingStatus)
    ? highIncome.agiSeparate
    : highIncome.agi;
  return (
    priorYearTax *
    (priorYearAgi > threshold ? highIncome.share : priorYearShare)
  );
}

/** Total income for a year, with net capital losses limited. */
function totalIncome(filingStatus, year) {
  const ordinary =
    year.selfEmploymentIncome +
    year.wages +
    year.investmentIncome +
    year.otherIncome;
  return netCapitalLosses({
    filingStatus,
    ordinaryIncome: ordinary,
    ...year,
  }).reduce((sum, amount) => sum + amount, 0);
}

/**
 * Federal deductions for `people65` filers who are 65 or older: the addition to
 * the standard deduction and the temporary senior deduction.
 */
export function calculateAgeDeduction({
  taxYear = TAX_YEAR,
  filingStatus,
  deductionType,
  people65,
  income,
}) {
  const people = Math.min(people65, isJoint(filingStatus) ? 2 : 1);
  const standard =
    deductionType === DeductionTypeEnum.STANDARD.name
      ? AGE_65_DEDUCTION[taxYear][filingStatus]
      : 0;
  const { amount, rate, start } = SENIOR_DEDUCTION;
  const senior = isMfs(filingStatus)
    ? 0
    : Math.max(0, amount - rate * Math.max(0, income - start[filingStatus]));
  return people * (standard + senior);
}

/** Whether a jurisdiction's tax takes off the business income deduction. */
function allowsQbiDeduction(jurisdiction, filingStatus, income) {
  if (jurisdiction === JurisdictionEnum.COLORADO.name) {
    const { joint, other } = COLORADO_QBI_MAX_INCOME;
    return income <= (isJoint(filingStatus) ? joint : other);
  }
  return (
    jurisdiction === JurisdictionEnum.FEDERAL.name ||
    STATES_WITH_QBI_DEDUCTION.has(jurisdiction)
  );
}

/**
 * Tax on a full year of income. Federal tax leaves out the Social Security and
 * Medicare tax withheld from wages, which isn't part of estimated tax. State tax
 * includes the tax of `city`, if given (see `calculateCityTax`).
 */
function calculateYear({
  taxYear,
  jurisdiction,
  filingStatus,
  deductionType,
  taxCredits,
  sameEarner,
  people65,
  city,
  year,
}) {
  const { shortTermCapitalGains, longTermCapitalGains, itemizedDeductions } =
    year;
  const gains = { shortTermCapitalGains, longTermCapitalGains };
  const isFederal = jurisdiction === JurisdictionEnum.FEDERAL.name;

  // On a joint return, the wages may be the other spouse's, who has a separate
  // Social Security limit.
  const selfEmploymentTax = calculateSelfEmploymentTax(
    year.selfEmploymentIncome,
    isJoint(filingStatus) && !sameEarner ? 0 : year.wages,
    taxYear,
  );
  const halfDeduction = STATES_WITHOUT_SELF_EMPLOYMENT_TAX_DEDUCTION.has(
    jurisdiction,
  )
    ? 0
    : selfEmploymentTax / 2;
  const businessIncome = Math.max(0, year.selfEmploymentIncome - halfDeduction);
  const ordinaryIncome =
    businessIncome + year.wages + year.investmentIncome + year.otherIncome;

  const netted = netCapitalLosses({ filingStatus, ordinaryIncome, ...gains });
  const adjustedIncome = netted.reduce((sum, amount) => sum + amount, 0);
  const deductionIn = (place, additionalDeduction = 0) =>
    calculateDeduction({
      taxYear,
      jurisdiction: place,
      filingStatus,
      deductionType,
      itemizedDeduction: itemizedDeductions,
      additionalDeduction,
      income: adjustedIncome,
      ordinaryIncome: netted[0],
    });
  const ageDeduction = isFederal
    ? calculateAgeDeduction({
        taxYear,
        filingStatus,
        deductionType,
        people65,
        income: adjustedIncome,
      })
    : 0;
  // Worked out before the top-bracket reduction of itemized deductions
  // (section 199A(e)(1)).
  const deductionForQbi =
    ageDeduction +
    (deductionType === DeductionTypeEnum.ITEMIZED.name
      ? itemizedDeductions
      : deductionIn(JurisdictionEnum.FEDERAL.name));
  const qbiDeduction = allowsQbiDeduction(
    jurisdiction,
    filingStatus,
    adjustedIncome,
  )
    ? calculateQbiDeduction({
        taxYear,
        filingStatus,
        businessIncome,
        taxableIncome: Math.max(0, adjustedIncome - deductionForQbi),
        longTermGains: netted[2],
      })
    : 0;

  const taxes = calculateTax({
    taxYear,
    jurisdiction,
    filingStatus,
    // Unlike the age deductions, this one also lowers federal alternative
    // minimum tax, which is worked out from income.
    ordinaryIncome: ordinaryIncome - (isFederal ? qbiDeduction : 0),
    ...gains,
    deductionType,
    itemizedDeduction: itemizedDeductions,
    additionalDeduction: isFederal ? ageDeduction : qbiDeduction,
  });
  delete taxes["Total Tax"];

  if (isFederal) {
    delete taxes["Medicare Tax"];
    delete taxes["Social Security Tax"];
    taxes["Self-Employment Tax"] = selfEmploymentTax;
    taxes["Additional Medicare Tax"] = calculateAdditionalMedicareTax(
      filingStatus,
      year.wages + selfEmploymentEarnings(year.selfEmploymentIncome),
    );
    // A net capital loss, up to the yearly limit, also lowers investment income.
    const netInvestmentIncome = Math.max(
      0,
      adjustedIncome - businessIncome - year.wages - year.otherIncome,
    );
    taxes.NIIT = calculateNetInvestmentIncomeTax(
      filingStatus,
      adjustedIncome - netInvestmentIncome,
      netInvestmentIncome,
    );
  }

  // Commuters pay on what they earn, residents on all their income.
  const localTax = calculateCityTax({
    taxYear,
    city,
    stateJurisdiction: jurisdiction,
    filingStatus,
    earners: [city?.worksOnly ? businessIncome + year.wages : ordinaryIncome],
    ...gains,
    deductionType,
    itemizedDeduction: itemizedDeductions,
  });

  return {
    adjustedIncome,
    deduction:
      deductionIn(jurisdiction, ageDeduction + qbiDeduction) + ageDeduction,
    halfDeduction,
    qbiDeduction,
    localTax,
    taxBreakdown: {
      ...taxes,
      ...(localTax && { [localTax.label]: localTax.amount }),
      // State credits don't lower local tax.
      "Total Tax":
        totalAfterCredits(taxes, taxCredits) + (localTax?.amount ?? 0),
    },
  };
}

const scale = (amounts, factor) =>
  Object.fromEntries(
    Object.entries(amounts).map(([key, amount]) => [key, amount * factor]),
  );

/**
 * The full year when the total is expected to be `expectedIncome`: no more
 * capital gains, and the rest arrives in the same mix as so far.
 */
function expectedYear({
  filingStatus,
  ordinary,
  gains,
  itemizedDeductions,
  factor,
  total,
}) {
  const soFar = Object.values(ordinary).reduce((sum, value) => sum + value, 0);
  const netGains = Math.max(
    gains.shortTermCapitalGains + gains.longTermCapitalGains,
    getMaxCapitalLossDeduction(filingStatus),
  );
  const target = Math.max(soFar, total - netGains);
  return {
    ...(soFar > 0
      ? scale(ordinary, target / soFar)
      : { ...ordinary, otherIncome: target }),
    ...gains,
    itemizedDeductions: itemizedDeductions * factor,
  };
}

/**
 * Estimated tax due through `timePeriod` (0-3). Income amounts are from
 * January 1 to the end of the period. The amount required is the smallest of:
 * - this year's tax with income so far projected to a full year (annualized)
 * - this year's tax on `expectedIncome`, if given
 * - last year's tax, if `includePriorYearCalculation` and it is filled in
 *
 * `expectedIncome`, `priorYearAgi` and `priorYearTax` are null when blank.
 * `sameEarner` says joint wages belong to the self-employed spouse. `people65` is
 * how many of the filers are 65 or older, which only changes federal tax.
 * `city` adds a local tax that the state collects.
 */
export function calculateEstimatedTaxes({
  taxYear = TAX_YEAR,
  jurisdiction,
  filingStatus,
  timePeriod,
  selfEmploymentIncome = 0,
  wages = 0,
  investmentIncome = 0,
  otherIncome = 0,
  shortTermCapitalGains = 0,
  longTermCapitalGains = 0,
  sameEarner = false,
  people65 = 0,
  city = null,
  expectedIncome = null,
  deductionType,
  itemizedDeductions = 0,
  taxCreditsAnnual = 0,
  includePriorYearCalculation = false,
  priorYearAgi = null,
  priorYearTax = null,
  withholding = 0,
}) {
  const rules = getEstimatedPaymentRules(jurisdiction, taxYear);
  const factor = ANNUALIZATION_MULTIPLIERS[timePeriod];
  const ordinary = {
    selfEmploymentIncome,
    wages,
    investmentIncome,
    otherIncome,
  };
  const gains = { shortTermCapitalGains, longTermCapitalGains };
  const calculate = (year) => ({
    income: totalIncome(filingStatus, year),
    ...calculateYear({
      taxYear,
      jurisdiction,
      filingStatus,
      deductionType,
      taxCredits: taxCreditsAnnual,
      sameEarner,
      people65,
      city,
      year,
    }),
  });

  const annualized = calculate(
    scale({ ...ordinary, ...gains, itemizedDeductions }, factor),
  );
  const usesExpectedIncome =
    expectedIncome !== null && timePeriod !== LAST_PERIOD;
  const expected = usesExpectedIncome
    ? calculate(
        expectedYear({
          filingStatus,
          ordinary,
          gains,
          itemizedDeductions,
          factor,
          total: expectedIncome,
        }),
      )
    : null;
  // Best guess at the year's actual income and tax.
  const fullYear = expected ?? annualized;
  const fullYearTax = fullYear.taxBreakdown["Total Tax"];

  const annualizedRequirement =
    rules.currentYearShare * annualized.taxBreakdown["Total Tax"];
  const expectedRequirement = expected
    ? rules.currentYearShare * expected.taxBreakdown["Total Tax"]
    : null;

  const priorYearLimit = rules.priorYearMaxIncome
    ? rules.priorYearMaxIncome[isMfs(filingStatus) ? "separate" : "default"]
    : Infinity;
  const isPriorYearDisallowed = fullYear.adjustedIncome >= priorYearLimit;
  const isPriorYearComplete =
    priorYearTax !== null && (priorYearAgi !== null || !rules.highIncome);
  const priorYearRequirement = isPriorYearComplete
    ? priorYearSafeHarbor({
        jurisdiction,
        priorYearAgi,
        priorYearTax,
        filingStatus,
      })
    : null;

  const options = [
    { basis: "annualized", amount: annualizedRequirement },
    { basis: "expected", amount: expectedRequirement },
    {
      basis: "priorYear",
      amount:
        includePriorYearCalculation && !isPriorYearDisallowed
          ? priorYearRequirement
          : null,
    },
  ].filter(({ amount }) => amount !== null);
  const lowest = options.reduce((best, option) =>
    option.amount < best.amount ? option : best,
  );

  const minOwed =
    (isMfs(filingStatus) && rules.minOwedSeparate) || rules.minOwed;
  const { requiredOverIncome } = rules;
  let notRequired = rules.notRequired ?? null;
  if (!notRequired && requiredOverIncome) {
    const limit = isJoint(filingStatus)
      ? requiredOverIncome.joint
      : requiredOverIncome.single;
    if (fullYear.income <= limit) notRequired = "lowIncome";
  }
  if (!notRequired && minOwed && fullYearTax > 0 && fullYearTax < minOwed) {
    notRequired = "smallBalance";
  }

  const requiredForYear = notRequired ? 0 : lowest.amount;
  const requiredSoFar = requiredForYear * rules.cumulativeDue[timePeriod];

  return {
    rules,
    minOwed,
    dueDate: rules.dueDates[timePeriod],
    notRequired,
    basis: lowest.basis,
    fullYear,
    usesExpectedIncome,
    annualizedRequirement,
    expectedRequirement,
    priorYearRequirement,
    priorYearLimit,
    isPriorYearDisallowed,
    isPriorYearComplete,
    requiredForYear,
    requiredSoFar,
    taxesOwed: requiredSoFar - withholding,
    averageTaxRate: fullYear.income > 0 ? fullYearTax / fullYear.income : 0,
  };
}
