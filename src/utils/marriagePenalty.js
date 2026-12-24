import {
  DeductionTypeEnum,
  FilingStatusEnum,
  JurisdictionEnum,
  JurisdictionNameToEnum,
  TAX_YEAR,
} from "../constants";
import { calculateTax } from "../taxFunctions";

const federalPlusState = (filingStatus, location, incomes) =>
  calculateTax({
    jurisdiction: JurisdictionEnum.FEDERAL.name,
    filingStatus,
    ...incomes,
    deductionType: DeductionTypeEnum.STANDARD.name,
    itemizedDeduction: 0,
    taxCredits: 0,
    ...location,
  });

// IRS Publication 555. Alaska and a few other states only let couples opt in.
const COMMUNITY_PROPERTY_STATES = new Set(
  [
    JurisdictionEnum.ARIZONA,
    JurisdictionEnum.CALIFORNIA,
    JurisdictionEnum.IDAHO,
    JurisdictionEnum.LOUISIANA,
    JurisdictionEnum.NEVADA,
    JurisdictionEnum.NEW_MEXICO,
    JurisdictionEnum.TEXAS,
    JurisdictionEnum.WASHINGTON,
    JurisdictionEnum.WISCONSIN,
  ].map(({ name }) => name),
);

/** True where spouses filing separately each report half of shared income. */
export const isCommunityPropertyState = (stateJurisdiction) =>
  COMMUNITY_PROPERTY_STATES.has(stateJurisdiction);

/** Sum two tax breakdowns key by key. */
export const sumBreakdowns = (a, b) => {
  const combined = {};
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const key of keys) {
    combined[key] = (a[key] || 0) + (b[key] || 0);
  }
  return combined;
};

/** `shared` with the payroll taxes, which follow each earner's wages, of `own`. */
const withOwnPayrollTaxes = (shared, own, stateJurisdiction) => {
  const payrollTaxes = [
    "Social Security Tax",
    "Medicare Tax",
    "Additional Medicare Tax",
    `${JurisdictionNameToEnum[stateJurisdiction].readable} Payroll Tax`,
  ];
  const result = { ...shared, "Total Tax": 0 };
  for (const key of payrollTaxes) {
    if (key in own) result[key] = own[key];
  }
  result["Total Tax"] = Object.values(result).reduce((sum, v) => sum + v, 0);
  return result;
};

/**
 * Compare a couple's taxes filing as two singles, jointly (MFJ) and
 * separately (MFS), all with standard deductions plus the given state
 * and optional city. In community property states, all income is assumed to be
 * shared, so each separate return reports half of it.
 *
 * Each person is { ordinaryIncome, shortTermCapitalGains, longTermCapitalGains }.
 * taxDifference is MFJ minus the two single returns: positive is a penalty.
 */
export function calculateMarriagePenalty(
  person1,
  person2,
  stateJurisdiction,
  city = null,
  taxYear = TAX_YEAR,
) {
  const location = { stateJurisdiction, city, taxYear };
  const { SINGLE, MARRIED_FILING_JOINTLY, MARRIED_FILING_SEPARATELY } =
    FilingStatusEnum;

  const tax1 = federalPlusState(SINGLE.name, location, person1);
  const tax2 = federalPlusState(SINGLE.name, location, person2);
  const taxMarried = federalPlusState(MARRIED_FILING_JOINTLY.name, location, {
    ordinaryIncome: {
      p1: person1.ordinaryIncome,
      p2: person2.ordinaryIncome,
    },
    shortTermCapitalGains:
      person1.shortTermCapitalGains + person2.shortTermCapitalGains,
    longTermCapitalGains:
      person1.longTermCapitalGains + person2.longTermCapitalGains,
    spouseGains: [person1, person2],
  });

  const separateReturn = (person) =>
    federalPlusState(MARRIED_FILING_SEPARATELY.name, location, person);
  let taxMFS1 = separateReturn(person1);
  let taxMFS2 = separateReturn(person2);
  if (isCommunityPropertyState(stateJurisdiction)) {
    const half = separateReturn({
      ordinaryIncome: (person1.ordinaryIncome + person2.ordinaryIncome) / 2,
      shortTermCapitalGains:
        (person1.shortTermCapitalGains + person2.shortTermCapitalGains) / 2,
      longTermCapitalGains:
        (person1.longTermCapitalGains + person2.longTermCapitalGains) / 2,
    });
    taxMFS1 = withOwnPayrollTaxes(half, taxMFS1, stateJurisdiction);
    taxMFS2 = withOwnPayrollTaxes(half, taxMFS2, stateJurisdiction);
  }

  const taxDifference = {};
  for (const key in taxMarried) {
    taxDifference[key] = taxMarried[key] - (tax1[key] || 0) - (tax2[key] || 0);
  }

  return {
    tax1,
    tax2,
    taxMarried,
    taxMFS1,
    taxMFS2,
    taxMFSCombined: sumBreakdowns(taxMFS1, taxMFS2),
    taxDifference,
  };
}
