import { JurisdictionEnum } from "../constants";

/**
 * Typical county income tax rates in 2026 and 2027, on state taxable income, in
 * the states where every county charges one:
 * - Maryland: the rate in 12 of its 24 counties, counting Baltimore City
 *   (dls.maryland.gov: 2026 county local tax rates)
 * - Indiana: Marion County, home to Indianapolis and the state's largest
 *   (in.gov/dor: Departmental Notice #1)
 */
export const COUNTY_INCOME_TAX_RATES = {
  [JurisdictionEnum.INDIANA.name]: 0.0202,
  [JurisdictionEnum.MARYLAND.name]: 0.032,
};
