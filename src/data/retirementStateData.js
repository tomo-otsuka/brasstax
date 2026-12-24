import { JurisdictionEnum } from "../constants";

/**
 * States with an income tax that leave 401(k), IRA and pension income untaxed
 * from retirement age. Other states' partial exclusions are not included.
 * aarp.org: "States That Do Not Tax Your Retirement Distributions".
 */
export const STATES_EXEMPTING_RETIREMENT_INCOME = new Set([
  JurisdictionEnum.ILLINOIS.name,
  JurisdictionEnum.IOWA.name,
  JurisdictionEnum.MISSISSIPPI.name,
  JurisdictionEnum.PENNSYLVANIA.name,
]);

/**
 * States that tax pre-tax contributions in the year they are made.
 * pa.gov: Personal Income Tax Guide, "Gross Compensation".
 */
export const STATES_TAXING_CONTRIBUTIONS = new Set([
  JurisdictionEnum.PENNSYLVANIA.name,
]);
