import {
  DeductionTypeEnum,
  FilingStatusEnum,
  JurisdictionEnum,
} from "../constants";
import { calculateTax } from "../taxFunctions";

const federalPlusState = (filingStatus, stateJurisdiction, incomes) =>
  calculateTax({
    jurisdiction: JurisdictionEnum.FEDERAL.name,
    filingStatus,
    ...incomes,
    deductionType: DeductionTypeEnum.STANDARD.name,
    itemizedDeduction: 0,
    taxCredits: 0,
    stateJurisdiction,
  });

/** Sum two tax breakdowns key by key. */
export const sumBreakdowns = (a, b) => {
  const combined = {};
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const key of keys) {
    combined[key] = (a[key] || 0) + (b[key] || 0);
  }
  return combined;
};

/**
 * Compare a couple's taxes filing as two singles, jointly (MFJ) and
 * separately (MFS), all with standard deductions plus the given state.
 *
 * Each person is { ordinaryIncome, shortTermCapitalGains, longTermCapitalGains }.
 * taxDifference is MFJ minus the two single returns: positive is a penalty.
 */
export function calculateMarriagePenalty(person1, person2, stateJurisdiction) {
  const { SINGLE, MARRIED_FILING_JOINTLY, MARRIED_FILING_SEPARATELY } =
    FilingStatusEnum;

  const tax1 = federalPlusState(SINGLE.name, stateJurisdiction, person1);
  const tax2 = federalPlusState(SINGLE.name, stateJurisdiction, person2);
  const taxMarried = federalPlusState(
    MARRIED_FILING_JOINTLY.name,
    stateJurisdiction,
    {
      ordinaryIncome: {
        p1: person1.ordinaryIncome,
        p2: person2.ordinaryIncome,
      },
      shortTermCapitalGains:
        person1.shortTermCapitalGains + person2.shortTermCapitalGains,
      longTermCapitalGains:
        person1.longTermCapitalGains + person2.longTermCapitalGains,
    },
  );
  const taxMFS1 = federalPlusState(
    MARRIED_FILING_SEPARATELY.name,
    stateJurisdiction,
    person1,
  );
  const taxMFS2 = federalPlusState(
    MARRIED_FILING_SEPARATELY.name,
    stateJurisdiction,
    person2,
  );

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
