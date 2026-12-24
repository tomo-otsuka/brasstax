import { FilingStatusEnum } from "../constants";

const byStatus = (single, joint, separate, headOfHousehold) => ({
  [FilingStatusEnum.SINGLE.name]: single,
  [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: joint,
  [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: separate,
  [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: headOfHousehold,
});

export const AccountTypeEnum = Object.freeze({
  IRA: { name: "ira", readable: "IRA" },
  WORKPLACE: { name: "401k", readable: "401(k) or similar plan at work" },
});

/**
 * 2026 yearly contribution limits. `most` is the highest at any age: ages
 * 60 to 63 get a larger catch-up in workplace plans.
 * irs.gov: "401(k) limit increases to $24,500 for 2026".
 */
export const CONTRIBUTION_LIMITS = {
  [AccountTypeEnum.IRA.name]: { base: 7500, from50: 8600, most: 8600 },
  [AccountTypeEnum.WORKPLACE.name]: {
    base: 24500,
    from50: 32500,
    most: 35750,
  },
};

/**
 * 2026 income ranges, `[start, end]`, over which IRA tax breaks shrink to
 * nothing. Same source.
 */
export const ROTH_IRA_PHASEOUT = byStatus(
  [153000, 168000],
  [242000, 252000],
  [0, 10000],
  [153000, 168000],
);
/** Traditional IRA deduction, for someone with a retirement plan at work. */
export const TRADITIONAL_IRA_PHASEOUT = byStatus(
  [81000, 91000],
  [129000, 149000],
  [0, 10000],
  [81000, 91000],
);
/** The same, for someone without one whose spouse has one. */
export const TRADITIONAL_IRA_SPOUSE_PHASEOUT = [242000, 252000];

/**
 * 2026 addition to the federal standard deduction from age 65, for both
 * spouses on a joint return. Rev. Proc. 2025-32. The separate $6,000 senior
 * deduction ends after 2028, so it is left out of retirement estimates.
 */
export const AGE_65_DEDUCTION = byStatus(2050, 2 * 1650, 1650, 2050);
