import {
  AMT_PARAMETERS,
  AMT_PHASEOUT_RATE,
  FEDERAL_STANDARD_DEDUCTIONS,
  FEDERAL_INCOME_TAX_BRACKETS,
  FILING_STATUS_TO_LONG_TERM_BRACKETS,
  ITEMIZED_REDUCTION_RATE,
} from "./data/federalTaxData.js";
import {
  STATE_TAX_DATA,
  STATE_STANDARD_DEDUCTION_AMOUNTS,
} from "./data/stateTaxData.js";
import { STATE_PAYROLL_TAXES } from "./data/statePayrollTaxData.js";
import { STATE_SENIOR_RULES } from "./data/stateSeniorRules.js";
import { STATE_TAX_RULES } from "./data/stateTaxRules.js";
import { calculateAgeDeduction, countFilers } from "./utils/ageDeduction";
import { calculateCityTax } from "./utils/cityTax";
import {
  FilingStatusEnum,
  DeductionTypeEnum,
  JurisdictionEnum,
  JurisdictionNameToEnum,
  TAX_YEAR,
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

const statePayrollTaxLabel = (jurisdiction) =>
  `${JurisdictionNameToEnum[jurisdiction].readable} Payroll Tax`;

/**
 * The taxpayer's situation that state rules depend on (see `STATE_TAX_RULES`).
 * Incomes are before deductions but after netting capital losses.
 */
function stateTaxContext({
  taxYear,
  jurisdiction,
  filingStatus,
  ordinaryIncome,
  shortTermCapitalGains,
  longTermCapitalGains,
  deductionType,
  itemizedDeduction,
  people65,
  earnedIncome,
  spouses,
}) {
  const income = ordinaryIncome + shortTermCapitalGains + longTermCapitalGains;
  const incomes = {
    ordinaryIncome,
    shortTermCapitalGains,
    longTermCapitalGains,
  };
  const needsFederalTax =
    STATE_TAX_RULES[taxYear][jurisdiction]?.federalTaxDeduction;
  const federalTaxes = needsFederalTax
    ? calculateTax({
        taxYear,
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus,
        ...incomes,
        deductionType,
        itemizedDeduction,
        additionalDeduction: calculateAgeDeduction({
          taxYear,
          filingStatus,
          deductionType,
          people65,
          income,
        }),
      })
    : {};
  return {
    ...incomes,
    taxYear,
    filingStatus,
    people: countFilers(filingStatus),
    people65: Math.min(people65, countFilers(filingStatus)),
    earnedIncome: earnedIncome ?? ordinaryIncome,
    spouses,
    income,
    federalTax: needsFederalTax
      ? federalTaxes["Federal Income Tax"] +
        federalTaxes["LTCG Tax"] +
        federalTaxes["Alternative Minimum Tax"] +
        federalTaxes["NIIT"]
      : 0,
  };
}

/**
 * A state's income tax after its credits, recapture and surtaxes. Leaves out
 * any separate LTCG tax (e.g. WA).
 *
 * `spouses` is each spouse's own `{ ordinaryIncome, shortTermCapitalGains,
 * longTermCapitalGains }` on a joint return, for states that tax spouses
 * separately or give two-earner credits. Without it, one earner is assumed.
 *
 * `people65` is how many filers are 65 or older, and `earnedIncome` is the part
 * of `ordinaryIncome` from work, by default all of it (see
 * `STATE_SENIOR_RULES`).
 */
export function calculateStateIncomeTax({
  taxYear = TAX_YEAR,
  jurisdiction,
  filingStatus,
  ordinaryIncome,
  shortTermCapitalGains = 0,
  longTermCapitalGains = 0,
  deductionType = DeductionTypeEnum.STANDARD.name,
  itemizedDeduction = 0,
  additionalDeduction = 0,
  people65 = 0,
  earnedIncome = null,
  spouses = null,
}) {
  const incomes = {
    taxYear,
    jurisdiction,
    filingStatus,
    ordinaryIncome,
    shortTermCapitalGains,
    longTermCapitalGains,
    deductionType,
    itemizedDeduction,
    additionalDeduction,
    people65,
    earnedIncome,
    spouses,
  };
  const [taxableOrdinary, taxableShortTerm, taxableLongTerm] =
    adjustIncomes(incomes);
  const taxableIncome = taxableOrdinary + taxableShortTerm + taxableLongTerm;
  const taxOn = (income, status = filingStatus) =>
    calculateIncomeTax({
      taxYear,
      jurisdiction,
      filingStatus: status,
      ordinaryIncome: income,
    });
  const { adjustTax, separateOnSameReturn } =
    STATE_TAX_RULES[taxYear][jurisdiction] || {};

  // What the couple would pay by splitting a joint return into two columns.
  // Itemized deductions are left joint, as we don't know whose they are.
  const separateTax =
    separateOnSameReturn &&
    spouses &&
    deductionType === DeductionTypeEnum.STANDARD.name
      ? spouses.reduce(
          (sum, spouse) =>
            sum +
            calculateStateIncomeTax({
              taxYear,
              jurisdiction,
              filingStatus: FilingStatusEnum.MARRIED_FILING_SEPARATELY.name,
              ...spouse,
            }),
          0,
        )
      : Infinity;

  const tax = taxOn(taxableIncome);
  const seniorCredit =
    people65 > 0 && STATE_SENIOR_RULES[taxYear][jurisdiction]?.credit;
  if (!adjustTax && !seniorCredit) return Math.min(tax, separateTax);

  const [ordinary, shortTerm, longTerm] = netCapitalLosses(incomes);
  const context = stateTaxContext({
    ...incomes,
    ordinaryIncome: ordinary,
    shortTermCapitalGains: shortTerm,
    longTermCapitalGains: longTerm,
  });
  const taxContext = {
    ...context,
    taxableIncome,
    taxableShortTerm,
    taxableLongTerm,
    deduction: calculateDeduction({
      taxYear,
      jurisdiction,
      filingStatus,
      deductionType,
      itemizedDeduction,
      income: context.income,
      ordinaryIncome: context.ordinaryIncome,
      people65,
      spouses,
    }),
    brackets:
      STATE_TAX_DATA[taxYear][jurisdiction].income_tax_brackets?.[filingStatus],
    taxOn,
  };
  const adjusted =
    (adjustTax ? adjustTax(tax, taxContext) : tax) -
    (seniorCredit ? seniorCredit(taxContext) : 0);
  return Math.min(Math.max(0, adjusted), separateTax);
}

/**
 * State payroll taxes withheld from wages, such as disability insurance and
 * paid leave. `earners` lists each earner's wages.
 */
export function calculateStatePayrollTax(
  jurisdiction,
  earners,
  taxYear = TAX_YEAR,
) {
  const taxes = STATE_PAYROLL_TAXES[taxYear][jurisdiction] || [];
  return earners.reduce(
    (total, wages) =>
      taxes.reduce(
        (sum, { rate, wageBase = Infinity, max = Infinity }) =>
          sum + Math.min(max, Math.min(wages, wageBase) * rate),
        total,
      ),
    0,
  );
}

/**
 * Main tax calculation entry point.
 * Uses Parameter Object pattern for extensibility.
 * `taxYear` is one of `TAX_YEARS`, here and in the functions below.
 * `stateJurisdiction` adds that state's income and payroll taxes to the federal
 * ones; a state as the primary `jurisdiction` gives its income tax alone.
 * `city` (see `calculateCityTax`) adds a city tax in `stateJurisdiction`.
 *
 * `additionalDeduction` comes off income in the primary jurisdiction on top of
 * the standard or itemized deduction. `people65` and `earnedIncome` only change
 * state and local tax (see `calculateStateIncomeTax`); for federal tax, pass
 * `calculateAgeDeduction` as the `additionalDeduction`.
 *
 * `ordinaryIncome` is a total, or an object with each earner's amount. On a
 * joint return with two earners, `spouseGains` can list whose gains are whose,
 * as `[{ shortTermCapitalGains, longTermCapitalGains }, ...]`; otherwise the
 * gains are split evenly.
 */
export function calculateTax({
  taxYear = TAX_YEAR,
  jurisdiction,
  filingStatus,
  ordinaryIncome,
  shortTermCapitalGains = 0,
  longTermCapitalGains = 0,
  deductionType = DeductionTypeEnum.STANDARD.name,
  itemizedDeduction = 0,
  additionalDeduction = 0,
  people65 = 0,
  earnedIncome = null,
  taxCredits = 0,
  stateJurisdiction = null,
  city = null,
  spouseGains = null,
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
  const spouses =
    countFilers(filingStatus) === 2 && earners.length === 2
      ? earners.map((earned, i) => ({
          ordinaryIncome: earned,
          shortTermCapitalGains:
            spouseGains?.[i].shortTermCapitalGains ?? stcg / 2,
          longTermCapitalGains:
            spouseGains?.[i].longTermCapitalGains ?? ltcg / 2,
        }))
      : null;

  const [adjOrdinaryIncome, adjShortTermCapitalGains, adjLongTermCapitalGains] =
    adjustIncomes({
      taxYear,
      jurisdiction,
      filingStatus,
      ordinaryIncome: totalOrdinaryIncome,
      shortTermCapitalGains: stcg,
      longTermCapitalGains: ltcg,
      deductionType,
      itemizedDeduction,
      additionalDeduction,
      people65,
      earnedIncome,
    });

  const taxBreakdown = {};

  // Primary Income Tax (could be Federal or a State depending on 'jurisdiction')
  const isFederal = jurisdiction === JurisdictionEnum.FEDERAL.name;
  const adjustedIncomes = {
    taxYear,
    jurisdiction,
    filingStatus,
    ordinaryIncome: adjOrdinaryIncome,
    shortTermCapitalGains: adjShortTermCapitalGains,
    longTermCapitalGains: adjLongTermCapitalGains,
  };

  const stateIncomes = {
    taxYear,
    filingStatus,
    ordinaryIncome: totalOrdinaryIncome,
    shortTermCapitalGains: stcg,
    longTermCapitalGains: ltcg,
    deductionType,
    itemizedDeduction,
    people65,
    earnedIncome,
    spouses,
  };

  taxBreakdown[incomeTaxLabel(jurisdiction)] = isFederal
    ? calculateIncomeTax(adjustedIncomes)
    : calculateStateIncomeTax({
        jurisdiction,
        ...stateIncomes,
        additionalDeduction,
      });

  // LTCG Tax (Federal preferential rates, or state-specific LTCG brackets such as WA)
  taxBreakdown["LTCG Tax"] = calculateLongTermCapitalGainsTax(adjustedIncomes);

  // Specific Federal payroll/investment taxes
  if (isFederal) {
    taxBreakdown["Alternative Minimum Tax"] = calculateAlternativeMinimumTax({
      taxYear,
      filingStatus,
      ordinaryIncome: totalOrdinaryIncome,
      shortTermCapitalGains: stcg,
      longTermCapitalGains: ltcg,
      itemizedDeduction:
        deductionType === DeductionTypeEnum.ITEMIZED.name
          ? itemizedDeduction
          : 0,
      taxableOrdinaryIncome: adjOrdinaryIncome + adjShortTermCapitalGains,
      regularTax: taxBreakdown["Federal Income Tax"] + taxBreakdown["LTCG Tax"],
    });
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
      (sum, income) => sum + calculateSocialSecurityTax(income, taxYear),
      0,
    );
  }

  // State Income Tax (and state LTCG tax, e.g. WA) if calculated ALONG with Federal
  if (stateJurisdiction) {
    const [ordinary, shortTerm, longTerm] = adjustIncomes({
      jurisdiction: stateJurisdiction,
      ...stateIncomes,
    });
    taxBreakdown[incomeTaxLabel(stateJurisdiction)] =
      calculateStateIncomeTax({
        jurisdiction: stateJurisdiction,
        ...stateIncomes,
      }) +
      calculateLongTermCapitalGainsTax({
        taxYear,
        jurisdiction: stateJurisdiction,
        filingStatus,
        ordinaryIncome: ordinary,
        shortTermCapitalGains: shortTerm,
        longTermCapitalGains: longTerm,
      });
    if (STATE_PAYROLL_TAXES[taxYear][stateJurisdiction]) {
      taxBreakdown[statePayrollTaxLabel(stateJurisdiction)] =
        calculateStatePayrollTax(stateJurisdiction, earners, taxYear);
    }
  }

  const cityTax = calculateCityTax({
    taxYear,
    city,
    stateJurisdiction,
    filingStatus,
    earners,
    shortTermCapitalGains: stcg,
    longTermCapitalGains: ltcg,
    deductionType,
    itemizedDeduction,
    people65,
    earnedIncome,
    spouses,
  });
  if (cityTax) {
    taxBreakdown[cityTax.label] = cityTax.amount;
  }

  taxBreakdown["Total Tax"] = totalAfterCredits(taxBreakdown, taxCredits);

  return taxBreakdown;
}

// Payroll taxes and the taxes on high earners' wages and investments, which
// nonrefundable credits can't reduce.
const isReducedByCredits = (label) =>
  !/^(Social Security Tax|Medicare Tax|Additional Medicare Tax|Self-Employment Tax|NIIT)$|Payroll Tax$/.test(
    label,
  );

/** Total of a breakdown's taxes after nonrefundable credits. */
export function totalAfterCredits(taxBreakdown, taxCredits = 0) {
  let creditable = 0;
  let other = 0;
  Object.entries(taxBreakdown).forEach(([label, tax]) => {
    if (label === "Total Tax") return;
    if (isReducedByCredits(label)) creditable += tax;
    else other += tax;
  });
  return Math.max(0, creditable - (taxCredits || 0)) + other;
}

/**
 * Nets capital losses against gains, then up to the yearly limit against
 * ordinary income. Returns [ordinary, short-term, long-term], none negative.
 */
export function netCapitalLosses({
  filingStatus,
  ordinaryIncome,
  shortTermCapitalGains = 0,
  longTermCapitalGains = 0,
}) {
  let netSTCG = shortTermCapitalGains;
  let netLTCG = longTermCapitalGains;
  if (netLTCG < 0) {
    netSTCG += netLTCG;
    netLTCG = 0;
  } else if (netSTCG < 0) {
    netLTCG += netSTCG;
    netSTCG = 0;
  }
  const netLoss = Math.min(0, netSTCG, netLTCG);
  const deductibleLoss = Math.max(
    netLoss,
    getMaxCapitalLossDeduction(filingStatus),
  );
  return [
    Math.max(0, Math.max(0, ordinaryIncome) + deductibleLoss),
    Math.max(0, netSTCG),
    Math.max(0, netLTCG),
  ];
}

/**
 * Taxable [ordinary, short-term, long-term] income: nets capital losses, then
 * takes deductions, plus state exemptions and untaxed gains, off ordinary
 * income first and long-term gains last.
 */
export function adjustIncomes({
  taxYear = TAX_YEAR,
  jurisdiction,
  filingStatus,
  ordinaryIncome,
  shortTermCapitalGains = 0,
  longTermCapitalGains = 0,
  deductionType = DeductionTypeEnum.STANDARD.name,
  itemizedDeduction = 0,
  additionalDeduction = 0,
  people65 = 0,
  earnedIncome = null,
  spouses = null,
}) {
  const [ordinary, shortTerm, longTerm] = netCapitalLosses({
    filingStatus,
    ordinaryIncome,
    shortTermCapitalGains,
    longTermCapitalGains,
  });
  const rules = STATE_TAX_RULES[taxYear][jurisdiction] || {};
  const context = stateTaxContext({
    taxYear,
    jurisdiction,
    filingStatus,
    ordinaryIncome: ordinary,
    shortTermCapitalGains: shortTerm,
    longTermCapitalGains: longTerm,
    deductionType,
    itemizedDeduction,
    people65,
    earnedIncome,
    spouses,
  });
  const deduction = calculateDeduction({
    taxYear,
    jurisdiction,
    filingStatus,
    deductionType,
    itemizedDeduction,
    additionalDeduction,
    income: context.income,
    ordinaryIncome: context.ordinaryIncome,
    people65,
    spouses,
  });
  const seniorDeduction =
    people65 > 0 && STATE_SENIOR_RULES[taxYear][jurisdiction]?.deduction;
  const subtractions =
    additionalDeduction +
    (rules.deductionIsCredit ? 0 : deduction) +
    (rules.exemption?.(context) || 0) +
    (seniorDeduction ? seniorDeduction(context) : 0) +
    (rules.federalTaxDeduction?.(context) || 0);

  const adjOrdinary = ordinary - subtractions;
  const adjSTCG =
    shortTerm -
    (rules.shortTermExclusion?.(context) || 0) +
    Math.min(0, adjOrdinary);
  const adjLTCG =
    longTerm - (rules.longTermExclusion?.(context) || 0) + Math.min(0, adjSTCG);

  return [Math.max(0, adjOrdinary), Math.max(0, adjSTCG), Math.max(0, adjLTCG)];
}

/**
 * Calculates deduction based on type and jurisdiction data. Some states change
 * it with income (before deductions), of which `ordinaryIncome` is part.
 * `additionalDeduction` isn't in the result, but lowers the taxable income that
 * federal itemized deductions shrink with. The addition to a state's standard
 * deduction for `people65` is in the result.
 */
export function calculateDeduction({
  taxYear = TAX_YEAR,
  jurisdiction,
  filingStatus,
  deductionType = DeductionTypeEnum.STANDARD.name,
  itemizedDeduction = 0,
  additionalDeduction = 0,
  income = 0,
  ordinaryIncome = income,
  people65 = 0,
  spouses = null,
}) {
  const { standardDeduction, maxDeduction } =
    STATE_TAX_RULES[taxYear][jurisdiction] || {};
  const context = {
    taxYear,
    filingStatus,
    people: countFilers(filingStatus),
    income,
    ordinaryIncome,
    spouses,
  };

  let deduction = 0;
  if (deductionType === DeductionTypeEnum.STANDARD.name) {
    const seniorAddition =
      STATE_SENIOR_RULES[taxYear][jurisdiction]?.standardDeduction;
    deduction =
      _getStandardDeduction(taxYear, jurisdiction, filingStatus) +
      (seniorAddition
        ? Math.min(people65, context.people) * seniorAddition(context)
        : 0);
    if (standardDeduction) deduction = standardDeduction(deduction, context);
  } else if (deductionType === DeductionTypeEnum.ITEMIZED.name) {
    deduction =
      jurisdiction === JurisdictionEnum.FEDERAL.name
        ? limitItemizedDeduction({
            taxYear,
            filingStatus,
            itemizedDeduction,
            income: income - additionalDeduction,
          })
        : itemizedDeduction;
  }
  return maxDeduction ? Math.min(deduction, maxDeduction(context)) : deduction;
}

/** Federal itemized deductions after the reduction in the top bracket. */
function limitItemizedDeduction({
  taxYear,
  filingStatus,
  itemizedDeduction,
  income,
}) {
  const [{ bracketStart: topBracketStart }] =
    FEDERAL_INCOME_TAX_BRACKETS[taxYear][filingStatus];
  const inTopBracket = Math.max(0, income - topBracketStart);
  return (
    itemizedDeduction -
    ITEMIZED_REDUCTION_RATE * Math.min(itemizedDeduction, inTopBracket)
  );
}

function _getStandardDeduction(taxYear, jurisdiction, filingStatus) {
  if (jurisdiction === JurisdictionEnum.FEDERAL.name) {
    return FEDERAL_STANDARD_DEDUCTIONS[taxYear][filingStatus] || 0;
  }
  const jurisdictionDeductions =
    STATE_STANDARD_DEDUCTION_AMOUNTS[taxYear][jurisdiction];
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
  taxYear = TAX_YEAR,
  jurisdiction,
  filingStatus,
  ordinaryIncome,
  shortTermCapitalGains = 0,
  longTermCapitalGains = 0,
}) {
  const isFederal = jurisdiction === JurisdictionEnum.FEDERAL.name;
  const bracketsConfig = isFederal
    ? FEDERAL_INCOME_TAX_BRACKETS[taxYear]
    : STATE_TAX_DATA[taxYear][jurisdiction]?.income_tax_brackets;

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
  taxYear = TAX_YEAR,
  jurisdiction,
  filingStatus,
  ordinaryIncome,
  shortTermCapitalGains = 0,
  longTermCapitalGains = 0,
}) {
  if (jurisdiction !== JurisdictionEnum.FEDERAL.name) {
    const stateData = STATE_TAX_DATA[taxYear][jurisdiction];
    const stateLtcgBrackets =
      filingStatus === FilingStatusEnum.MARRIED_FILING_SEPARATELY.name
        ? stateData?.separate_long_term_capital_gains_brackets
        : stateData?.long_term_capital_gains_brackets;
    if (!stateLtcgBrackets || longTermCapitalGains <= 0) {
      return 0;
    }
    return calculateTaxFromBrackets(longTermCapitalGains, stateLtcgBrackets);
  }
  const taxBrackets =
    FILING_STATUS_TO_LONG_TERM_BRACKETS[taxYear][filingStatus];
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

/**
 * Alternative minimum tax: what a second calculation, with an exemption in
 * place of the standard deduction and rates of 26% and 28%, adds to
 * `regularTax`. Long-term gains keep their lower rates, on top of
 * `taxableOrdinaryIncome`. Itemized deductions count in full, although the part
 * for state and local taxes would not. The top-bracket reduction doesn't apply.
 */
export function calculateAlternativeMinimumTax({
  taxYear = TAX_YEAR,
  filingStatus,
  ordinaryIncome,
  shortTermCapitalGains = 0,
  longTermCapitalGains = 0,
  itemizedDeduction = 0,
  taxableOrdinaryIncome,
  regularTax,
}) {
  const [ordinary, shortTerm, longTerm] = netCapitalLosses({
    filingStatus,
    ordinaryIncome,
    shortTermCapitalGains,
    longTermCapitalGains,
  });
  const { exemption, minExemption, phaseoutStart, highRateStart } =
    AMT_PARAMETERS[taxYear][filingStatus];
  const income = Math.max(
    0,
    ordinary + shortTerm + longTerm - itemizedDeduction,
  );
  const reduction = AMT_PHASEOUT_RATE * Math.max(0, income - phaseoutStart);
  const base = Math.max(
    0,
    income - Math.max(minExemption, exemption - reduction),
  );

  const taxOn = (amount) =>
    calculateTaxFromBrackets(amount, [
      { bracketStart: highRateStart, rate: 0.28 },
      { bracketStart: 0, rate: 0.26 },
    ]);
  const gains = Math.min(base, longTerm);
  const gainsTax = calculateLongTermCapitalGainsTax({
    taxYear,
    jurisdiction: JurisdictionEnum.FEDERAL.name,
    filingStatus,
    ordinaryIncome: taxableOrdinaryIncome,
    longTermCapitalGains: gains,
  });
  const minimumTax = Math.min(taxOn(base), taxOn(base - gains) + gainsTax);
  return Math.max(0, minimumTax - regularTax);
}

export function calculateSocialSecurityTax(ordinaryIncome, taxYear = TAX_YEAR) {
  const applicableIncome = Math.min(
    ordinaryIncome,
    SOCIAL_SECURITY_WAGE_BASE_LIMIT[taxYear],
  );
  return applicableIncome * SOCIAL_SECURITY_RATE;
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
export function calculateFederalIncomeTax(
  ordinaryIncome,
  filingStatus,
  taxYear = TAX_YEAR,
) {
  return calculateTax({
    taxYear,
    jurisdiction: JurisdictionEnum.FEDERAL.name,
    filingStatus,
    ordinaryIncome,
  })["Federal Income Tax"];
}
