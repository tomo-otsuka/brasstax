import {
  FEDERAL_STANDARD_DEDUCTIONS,
  FEDERAL_INCOME_TAX_BRACKETS,
  FILING_STATUS_TO_LONG_TERM_BRACKETS,
} from "./data/federalTaxData.js";
import {
  STATE_TAX_DATA,
  STATE_STANDARD_DEDUCTION_AMOUNTS,
} from "./data/stateTaxData.js";
import { calculateCityTax } from "./utils/cityTax";
import {
  FilingStatusEnum,
  DeductionTypeEnum,
  JurisdictionEnum,
  JurisdictionNameToEnum,
  MEDICARE_RATE,
  SOCIAL_SECURITY_RATE,
  SOCIAL_SECURITY_WAGE_BASE_LIMIT,
  ADDITIONAL_MEDICARE_RATE,
  ADDITIONAL_MEDICARE_THRESHOLD_JOINT,
  ADDITIONAL_MEDICARE_THRESHOLD_SINGLE,
  ADDITIONAL_MEDICARE_THRESHOLD_SEPARATE,
  NIIT_RATE,
  NIIT_THRESHOLD_SINGLE,
  NIIT_THRESHOLD_JOINT,
  NIIT_THRESHOLD_SEPARATE,
} from "./constants";

const MAX_CAPITAL_LOSS_DEDUCTION = 3000;
const MAX_CAPITAL_LOSS_DEDUCTION_SEPARATE = 1500;

/**
 * Maximum net capital loss deductible against ordinary income, as a negative number.
 */
export function getMaxCapitalLossDeduction(filingStatus) {
  return filingStatus === FilingStatusEnum.MARRIED_FILING_SEPARATELY.name
    ? -MAX_CAPITAL_LOSS_DEDUCTION_SEPARATE
    : -MAX_CAPITAL_LOSS_DEDUCTION;
}

/**
 * Breakdown label for a jurisdiction's income tax, e.g. "California Income Tax".
 */
function incomeTaxLabel(jurisdiction) {
  if (jurisdiction === JurisdictionEnum.FEDERAL.name) {
    return "Federal Income Tax";
  }
  return `${JurisdictionNameToEnum[jurisdiction]?.readable || jurisdiction} Income Tax`;
}

/**
 * Income tax plus any separate LTCG tax (e.g. WA) for a state jurisdiction.
 */
function calculateStateTax({
  jurisdiction,
  filingStatus,
  ordinaryIncome,
  shortTermCapitalGains,
  longTermCapitalGains,
  deductionType,
  itemizedDeduction,
}) {
  const [adjOrdinaryIncome, adjShortTermCapitalGains, adjLongTermCapitalGains] =
    adjustIncomes({
      jurisdiction,
      filingStatus,
      ordinaryIncome,
      shortTermCapitalGains,
      longTermCapitalGains,
      deductionType,
      itemizedDeduction,
    });
  const adjustedIncomes = {
    jurisdiction,
    filingStatus,
    ordinaryIncome: adjOrdinaryIncome,
    shortTermCapitalGains: adjShortTermCapitalGains,
    longTermCapitalGains: adjLongTermCapitalGains,
  };
  return (
    calculateIncomeTax(adjustedIncomes) +
    calculateLongTermCapitalGainsTax(adjustedIncomes)
  );
}

/**
 * Main tax calculation entry point.
 * Uses Parameter Object pattern for extensibility.
 * `city` (see `calculateCityTax`) adds a city tax in `stateJurisdiction`.
 */
export function calculateTax({
  jurisdiction,
  filingStatus,
  ordinaryIncome,
  shortTermCapitalGains = 0,
  longTermCapitalGains = 0,
  deductionType = DeductionTypeEnum.STANDARD.name,
  itemizedDeduction = 0,
  taxCredits = 0,
  stateJurisdiction = null,
  city = null,
}) {
  // Handle ordinaryIncome as either a single number or an object of earners
  const earners = (
    typeof ordinaryIncome === "object" && ordinaryIncome !== null
      ? Object.values(ordinaryIncome)
      : [ordinaryIncome]
  ).map((v) => Math.max(0, Number(v) || 0));
  const totalOrdinaryIncome = earners.reduce((a, b) => a + b, 0);
  const stcg = Number(shortTermCapitalGains) || 0;
  const ltcg = Number(longTermCapitalGains) || 0;

  const [adjOrdinaryIncome, adjShortTermCapitalGains, adjLongTermCapitalGains] =
    adjustIncomes({
      jurisdiction,
      filingStatus,
      ordinaryIncome: totalOrdinaryIncome,
      shortTermCapitalGains: stcg,
      longTermCapitalGains: ltcg,
      deductionType,
      itemizedDeduction,
    });

  const taxBreakdown = {};

  // Primary Income Tax (could be Federal or a State depending on 'jurisdiction')
  const isFederal = jurisdiction === JurisdictionEnum.FEDERAL.name;
  const adjustedIncomes = {
    jurisdiction,
    filingStatus,
    ordinaryIncome: adjOrdinaryIncome,
    shortTermCapitalGains: adjShortTermCapitalGains,
    longTermCapitalGains: adjLongTermCapitalGains,
  };

  taxBreakdown[incomeTaxLabel(jurisdiction)] =
    calculateIncomeTax(adjustedIncomes);

  // LTCG Tax (Federal preferential rates, or state-specific LTCG brackets such as WA)
  taxBreakdown["LTCG Tax"] = calculateLongTermCapitalGainsTax(adjustedIncomes);

  // Specific Federal payroll/investment taxes
  if (isFederal) {
    taxBreakdown["Additional Medicare Tax"] = calculateAdditionalMedicareTax(
      filingStatus,
      totalOrdinaryIncome,
    );
    const maxCapLossDeduction = getMaxCapitalLossDeduction(filingStatus);
    const netCapGainOrLoss = stcg + ltcg;
    const magiOrdinaryIncome =
      netCapGainOrLoss < 0
        ? Math.max(
            0,
            totalOrdinaryIncome +
              Math.max(netCapGainOrLoss, maxCapLossDeduction),
          )
        : totalOrdinaryIncome;
    const netInvestmentIncome = Math.max(0, netCapGainOrLoss);

    taxBreakdown["NIIT"] = calculateNetInvestmentIncomeTax(
      filingStatus,
      magiOrdinaryIncome,
      netInvestmentIncome,
    );
    taxBreakdown["Medicare Tax"] = totalOrdinaryIncome * MEDICARE_RATE;
    taxBreakdown["Social Security Tax"] = earners.reduce(
      (sum, income) => sum + calculateSocialSecurityTax(income),
      0,
    );
  }

  // State Income Tax (and state LTCG tax, e.g. WA) if calculated ALONG with Federal
  if (stateJurisdiction) {
    taxBreakdown[incomeTaxLabel(stateJurisdiction)] = calculateStateTax({
      jurisdiction: stateJurisdiction,
      filingStatus,
      ordinaryIncome: totalOrdinaryIncome,
      shortTermCapitalGains: stcg,
      longTermCapitalGains: ltcg,
      deductionType,
      itemizedDeduction,
    });
  }

  const cityTax = calculateCityTax({
    city,
    stateJurisdiction,
    filingStatus,
    earners,
    shortTermCapitalGains: stcg,
    longTermCapitalGains: ltcg,
    deductionType,
    itemizedDeduction,
  });
  if (cityTax) {
    taxBreakdown[cityTax.label] = cityTax.amount;
  }

  // Calculate Finals
  let totalTax = Object.values(taxBreakdown).reduce((sum, tax) => sum + tax, 0);
  totalTax -= taxCredits || 0;
  totalTax = Math.max(0, totalTax);

  taxBreakdown["Total Tax"] = totalTax;

  return taxBreakdown;
}

/**
 * Adjusts incomes for deductions and capital loss carryovers.
 */
export function adjustIncomes({
  jurisdiction,
  filingStatus,
  ordinaryIncome,
  shortTermCapitalGains = 0,
  longTermCapitalGains = 0,
  deductionType = DeductionTypeEnum.STANDARD.name,
  itemizedDeduction = 0,
}) {
  let adjSTCG = shortTermCapitalGains;
  let adjLTCG = longTermCapitalGains;
  let adjOrdinary = Math.max(0, ordinaryIncome);
  const maxCapLossDeduction = getMaxCapitalLossDeduction(filingStatus);

  if (adjSTCG < 0 && adjLTCG < 0) {
    adjOrdinary += Math.max(adjSTCG + adjLTCG, maxCapLossDeduction);
    adjSTCG = 0;
    adjLTCG = 0;
  } else if (adjLTCG < 0) {
    adjSTCG += adjLTCG;
    adjLTCG = 0;
    if (adjSTCG < 0) {
      adjOrdinary += Math.max(adjSTCG, maxCapLossDeduction);
      adjSTCG = 0;
    }
  } else if (adjSTCG < 0) {
    adjLTCG += adjSTCG;
    adjSTCG = 0;
    if (adjLTCG < 0) {
      adjOrdinary += Math.max(adjLTCG, maxCapLossDeduction);
      adjLTCG = 0;
    }
  }
  adjOrdinary = Math.max(0, adjOrdinary);

  const deduction = calculateDeduction({
    jurisdiction,
    filingStatus,
    deductionType,
    itemizedDeduction,
  });

  adjOrdinary -= deduction;
  if (adjOrdinary < 0) {
    adjSTCG += adjOrdinary;
  }
  if (adjSTCG < 0) {
    adjLTCG += adjSTCG;
  }

  return [Math.max(0, adjOrdinary), Math.max(0, adjSTCG), Math.max(0, adjLTCG)];
}

/**
 * Calculates deduction based on type and jurisdiction data.
 */
export function calculateDeduction({
  jurisdiction,
  filingStatus,
  deductionType = DeductionTypeEnum.STANDARD.name,
  itemizedDeduction = 0,
}) {
  if (deductionType === DeductionTypeEnum.STANDARD.name) {
    return _getStandardDeduction(jurisdiction, filingStatus);
  }
  if (deductionType === DeductionTypeEnum.ITEMIZED.name) {
    return itemizedDeduction;
  }
  return 0;
}

function _getStandardDeduction(jurisdiction, filingStatus) {
  if (jurisdiction === JurisdictionEnum.FEDERAL.name) {
    return FEDERAL_STANDARD_DEDUCTIONS[filingStatus] || 0;
  }
  const jurisdictionDeductions = STATE_STANDARD_DEDUCTION_AMOUNTS[jurisdiction];
  if (!jurisdictionDeductions) {
    return 0;
  }
  return jurisdictionDeductions[filingStatus] || 0;
}

/**
 * Generic helper to calculate tax from a set of brackets.
 */
export function calculateTaxFromBrackets(income, brackets) {
  let totalTax = 0;
  let remainingIncome = income;

  for (const bracket of brackets) {
    if (remainingIncome > bracket.bracketStart) {
      const taxableInBracket = remainingIncome - bracket.bracketStart;
      totalTax += taxableInBracket * bracket.rate;
      remainingIncome = bracket.bracketStart;
    }
  }
  return totalTax;
}

/**
 * Core bracket-based income tax calculation.
 */
export function calculateIncomeTax({
  jurisdiction,
  filingStatus,
  ordinaryIncome,
  shortTermCapitalGains = 0,
  longTermCapitalGains = 0,
}) {
  const isFederal = jurisdiction === JurisdictionEnum.FEDERAL.name;
  const bracketsConfig = isFederal
    ? FEDERAL_INCOME_TAX_BRACKETS
    : STATE_TAX_DATA[jurisdiction]?.income_tax_brackets;

  if (!bracketsConfig) {
    return 0;
  }
  const brackets = bracketsConfig[filingStatus];
  if (!brackets) {
    return 0;
  }

  let applicableIncome = ordinaryIncome + shortTermCapitalGains;
  if (!isFederal) {
    applicableIncome += longTermCapitalGains;
  }

  return calculateTaxFromBrackets(applicableIncome, brackets);
}

/**
 * Dedicated LTCG tax calculation for jurisdictions with separate LTCG brackets (Federal, WA).
 */
export function calculateLongTermCapitalGainsTax({
  jurisdiction,
  filingStatus,
  ordinaryIncome,
  shortTermCapitalGains = 0,
  longTermCapitalGains = 0,
}) {
  if (jurisdiction !== JurisdictionEnum.FEDERAL.name) {
    const stateLtcgBrackets =
      STATE_TAX_DATA[jurisdiction]?.long_term_capital_gains_brackets;
    if (!stateLtcgBrackets || longTermCapitalGains <= 0) {
      return 0;
    }
    return calculateTaxFromBrackets(longTermCapitalGains, stateLtcgBrackets);
  }
  const taxBrackets = FILING_STATUS_TO_LONG_TERM_BRACKETS[filingStatus];
  let accountedIncome = ordinaryIncome + shortTermCapitalGains;
  let longTermCapitalGainsTax = 0;
  let unaccountedLongTermCapitalGains = longTermCapitalGains;

  for (const taxBracket of taxBrackets) {
    if (taxBracket.bracketEnd < ordinaryIncome + shortTermCapitalGains) {
      continue;
    }

    const gainsInBracket = Math.min(
      unaccountedLongTermCapitalGains,
      taxBracket.bracketEnd - accountedIncome,
    );

    longTermCapitalGainsTax += gainsInBracket * taxBracket.rate;
    unaccountedLongTermCapitalGains -= gainsInBracket;
    accountedIncome += gainsInBracket;
  }
  return longTermCapitalGainsTax;
}

export function calculateSocialSecurityTax(ordinaryIncome) {
  const applicableIncome = Math.min(
    ordinaryIncome,
    SOCIAL_SECURITY_WAGE_BASE_LIMIT,
  );
  return applicableIncome * SOCIAL_SECURITY_RATE;
}

export function calculateMedicareTax(filingStatus, ordinaryIncome) {
  const additionalTax = calculateAdditionalMedicareTax(
    filingStatus,
    ordinaryIncome,
  );
  return ordinaryIncome * MEDICARE_RATE + additionalTax;
}

export function calculateAdditionalMedicareTax(filingStatus, ordinaryIncome) {
  let additionalTaxThreshold = ADDITIONAL_MEDICARE_THRESHOLD_SINGLE;
  if (filingStatus === FilingStatusEnum.MARRIED_FILING_JOINTLY.name) {
    additionalTaxThreshold = ADDITIONAL_MEDICARE_THRESHOLD_JOINT;
  } else if (filingStatus === FilingStatusEnum.MARRIED_FILING_SEPARATELY.name) {
    additionalTaxThreshold = ADDITIONAL_MEDICARE_THRESHOLD_SEPARATE;
  }
  const additionalTaxApplicableIncome = Math.max(
    0,
    ordinaryIncome - additionalTaxThreshold,
  );
  return additionalTaxApplicableIncome * ADDITIONAL_MEDICARE_RATE;
}

const NIIT_THRESHOLDS = {
  [FilingStatusEnum.SINGLE.name]: NIIT_THRESHOLD_SINGLE,
  [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: NIIT_THRESHOLD_JOINT,
  [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: NIIT_THRESHOLD_SEPARATE,
  [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: NIIT_THRESHOLD_SINGLE,
};

export function calculateNetInvestmentIncomeTax(
  filingStatus,
  ordinaryIncome,
  capitalGains,
) {
  const threshold = NIIT_THRESHOLDS[filingStatus];
  const applicableIncome = Math.max(
    0,
    Math.min(ordinaryIncome + capitalGains - threshold, capitalGains),
  );
  return applicableIncome * NIIT_RATE;
}

/**
 * Federal income tax (no FICA/NIIT) on ordinary income with the standard
 * deduction.
 */
export function calculateFederalIncomeTax(ordinaryIncome, filingStatus) {
  return calculateTax({
    jurisdiction: JurisdictionEnum.FEDERAL.name,
    filingStatus,
    ordinaryIncome,
  })["Federal Income Tax"];
}
