import { byStatus, FilingStatusEnum } from "../constants";

// 2026: Rev. Proc. 2025-32. 2027: irs.gov, Rev. Proc. 2026-35.

const FEDERAL_STANDARD_DEDUCTIONS_2026 = {
  [FilingStatusEnum.SINGLE.name]: 16100,
  [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 32200,
  [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 16100,
  [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 24150,
};

const FEDERAL_INCOME_TAX_BRACKETS_2026 = {
  [FilingStatusEnum.SINGLE.name]: [
    { bracketStart: 640600, rate: 0.37 },
    { bracketStart: 256225, rate: 0.35 },
    { bracketStart: 201775, rate: 0.32 },
    { bracketStart: 105700, rate: 0.24 },
    { bracketStart: 50400, rate: 0.22 },
    { bracketStart: 12400, rate: 0.12 },
    { bracketStart: 0, rate: 0.1 },
  ],
  [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
    { bracketStart: 768700, rate: 0.37 },
    { bracketStart: 512450, rate: 0.35 },
    { bracketStart: 403550, rate: 0.32 },
    { bracketStart: 211400, rate: 0.24 },
    { bracketStart: 100800, rate: 0.22 },
    { bracketStart: 24800, rate: 0.12 },
    { bracketStart: 0, rate: 0.1 },
  ],
  [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
    { bracketStart: 384350, rate: 0.37 },
    { bracketStart: 256225, rate: 0.35 },
    { bracketStart: 201775, rate: 0.32 },
    { bracketStart: 105700, rate: 0.24 },
    { bracketStart: 50400, rate: 0.22 },
    { bracketStart: 12400, rate: 0.12 },
    { bracketStart: 0, rate: 0.1 },
  ],
  [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
    { bracketStart: 640600, rate: 0.37 },
    { bracketStart: 256200, rate: 0.35 },
    { bracketStart: 201750, rate: 0.32 },
    { bracketStart: 105700, rate: 0.24 },
    { bracketStart: 67450, rate: 0.22 },
    { bracketStart: 17700, rate: 0.12 },
    { bracketStart: 0, rate: 0.1 },
  ],
};

const AMT_PARAMETERS_2026 = {
  [FilingStatusEnum.SINGLE.name]: {
    exemption: 90100,
    minExemption: 0,
    phaseoutStart: 500000,
    highRateStart: 244500,
  },
  [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: {
    exemption: 140200,
    minExemption: 0,
    phaseoutStart: 1000000,
    highRateStart: 244500,
  },
  [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: {
    exemption: 70100,
    minExemption: -70100,
    phaseoutStart: 500000,
    highRateStart: 122250,
  },
  [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: {
    exemption: 90100,
    minExemption: 0,
    phaseoutStart: 500000,
    highRateStart: 244500,
  },
};

const FILING_STATUS_TO_LONG_TERM_BRACKETS_2026 = {
  [FilingStatusEnum.SINGLE.name]: [
    { bracketEnd: 49450, rate: 0 },
    { bracketEnd: 545500, rate: 0.15 },
    { bracketEnd: Infinity, rate: 0.2 },
  ],
  [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
    { bracketEnd: 98900, rate: 0 },
    { bracketEnd: 613700, rate: 0.15 },
    { bracketEnd: Infinity, rate: 0.2 },
  ],
  [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
    { bracketEnd: 49450, rate: 0 },
    { bracketEnd: 306850, rate: 0.15 },
    { bracketEnd: Infinity, rate: 0.2 },
  ],
  [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
    { bracketEnd: 66200, rate: 0 },
    { bracketEnd: 579600, rate: 0.15 },
    { bracketEnd: Infinity, rate: 0.2 },
  ],
};

const FEDERAL_STANDARD_DEDUCTIONS_2027 = {
  [FilingStatusEnum.SINGLE.name]: 16600,
  [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 33200,
  [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 16600,
  [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 24925,
};

const FEDERAL_INCOME_TAX_BRACKETS_2027 = {
  [FilingStatusEnum.SINGLE.name]: [
    { bracketStart: 661375, rate: 0.37 },
    { bracketStart: 264550, rate: 0.35 },
    { bracketStart: 208325, rate: 0.32 },
    { bracketStart: 109125, rate: 0.24 },
    { bracketStart: 52025, rate: 0.22 },
    { bracketStart: 12800, rate: 0.12 },
    { bracketStart: 0, rate: 0.1 },
  ],
  [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
    { bracketStart: 793650, rate: 0.37 },
    { bracketStart: 529100, rate: 0.35 },
    { bracketStart: 416650, rate: 0.32 },
    { bracketStart: 218250, rate: 0.24 },
    { bracketStart: 104050, rate: 0.22 },
    { bracketStart: 25600, rate: 0.12 },
    { bracketStart: 0, rate: 0.1 },
  ],
  [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
    { bracketStart: 396825, rate: 0.37 },
    { bracketStart: 264550, rate: 0.35 },
    { bracketStart: 208325, rate: 0.32 },
    { bracketStart: 109125, rate: 0.24 },
    { bracketStart: 52025, rate: 0.22 },
    { bracketStart: 12800, rate: 0.12 },
    { bracketStart: 0, rate: 0.1 },
  ],
  [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
    { bracketStart: 661350, rate: 0.37 },
    { bracketStart: 264550, rate: 0.35 },
    { bracketStart: 208300, rate: 0.32 },
    { bracketStart: 109100, rate: 0.24 },
    { bracketStart: 69650, rate: 0.22 },
    { bracketStart: 18250, rate: 0.12 },
    { bracketStart: 0, rate: 0.1 },
  ],
};

const AMT_PARAMETERS_2027 = {
  [FilingStatusEnum.SINGLE.name]: {
    exemption: 93000,
    minExemption: 0,
    phaseoutStart: 515950,
    highRateStart: 252500,
  },
  [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: {
    exemption: 144700,
    minExemption: 0,
    phaseoutStart: 1031900,
    highRateStart: 252500,
  },
  [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: {
    exemption: 72350,
    minExemption: -72350,
    phaseoutStart: 515950,
    highRateStart: 126250,
  },
  [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: {
    exemption: 93000,
    minExemption: 0,
    phaseoutStart: 515950,
    highRateStart: 252500,
  },
};

const FILING_STATUS_TO_LONG_TERM_BRACKETS_2027 = {
  [FilingStatusEnum.SINGLE.name]: [
    { bracketEnd: 51050, rate: 0 },
    { bracketEnd: 563200, rate: 0.15 },
    { bracketEnd: Infinity, rate: 0.2 },
  ],
  [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
    { bracketEnd: 102100, rate: 0 },
    { bracketEnd: 633600, rate: 0.15 },
    { bracketEnd: Infinity, rate: 0.2 },
  ],
  [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
    { bracketEnd: 51050, rate: 0 },
    { bracketEnd: 316800, rate: 0.15 },
    { bracketEnd: Infinity, rate: 0.2 },
  ],
  [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
    { bracketEnd: 68350, rate: 0 },
    { bracketEnd: 598400, rate: 0.15 },
    { bracketEnd: Infinity, rate: 0.2 },
  ],
};

// By tax year, then filing status.
export const FEDERAL_STANDARD_DEDUCTIONS = {
  2026: FEDERAL_STANDARD_DEDUCTIONS_2026,
  2027: FEDERAL_STANDARD_DEDUCTIONS_2027,
};
export const FEDERAL_INCOME_TAX_BRACKETS = {
  2026: FEDERAL_INCOME_TAX_BRACKETS_2026,
  2027: FEDERAL_INCOME_TAX_BRACKETS_2027,
};
export const FILING_STATUS_TO_LONG_TERM_BRACKETS = {
  2026: FILING_STATUS_TO_LONG_TERM_BRACKETS_2026,
  2027: FILING_STATUS_TO_LONG_TERM_BRACKETS_2027,
};

/**
 * Addition to the standard deduction for each person 65 or older, by filing
 * status. Rev. Proc. 2025-32 and 2026-35.
 */
export const AGE_65_DEDUCTION = {
  2026: byStatus(2050, 1650, 1650, 2050),
  2027: byStatus(2100, 1700, 1700, 2100),
};

/**
 * Senior deduction (section 151(d)(5)(C)), for each person 65 or older in 2025
 * through 2028, with either deduction type. It shrinks by `rate` of income over
 * `start`. Married people only get it on a joint return.
 */
export const SENIOR_DEDUCTION = {
  amount: 6000,
  rate: 0.06,
  start: byStatus(75000, 150000, null, 75000),
};

/**
 * Section 68, from 2026: itemized deductions shrink by this share of themselves,
 * or of taxable income in the top bracket if that is less, so that they save at
 * most 35 cents on the dollar.
 */
export const ITEMIZED_REDUCTION_RATE = 2 / 37;

/**
 * Alternative minimum tax (irs.gov: Form 6251). The exemption shrinks by
 * `AMT_PHASEOUT_RATE` for each dollar of income over `phaseoutStart`, down to
 * `minExemption`. Below zero it adds to income, a rule only for separate filers.
 */
export const AMT_PHASEOUT_RATE = 0.5;
export const AMT_PARAMETERS = {
  2026: AMT_PARAMETERS_2026,
  2027: AMT_PARAMETERS_2027,
};
