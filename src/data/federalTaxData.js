import { FilingStatusEnum } from "../constants";

export const FEDERAL_STANDARD_DEDUCTIONS = {
  [FilingStatusEnum.SINGLE.name]: 16100,
  [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 32200,
  [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 16100,
  [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 24150,
};

export const FEDERAL_INCOME_TAX_BRACKETS = {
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

/**
 * 2026 alternative minimum tax (irs.gov: Form 6251). The exemption shrinks by
 * `AMT_PHASEOUT_RATE` for each dollar of income over `phaseoutStart`, down to
 * `minExemption`. Below zero it adds to income, a rule only for separate filers.
 */
export const AMT_PHASEOUT_RATE = 0.5;
export const AMT_PARAMETERS = {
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

export const FILING_STATUS_TO_LONG_TERM_BRACKETS = {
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
