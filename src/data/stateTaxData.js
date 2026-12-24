import { FilingStatusEnum, JurisdictionEnum } from "../constants";
import { FEDERAL_STANDARD_DEDUCTIONS } from "./federalTaxData.js";
import {
  INCOME_TAX_BRACKETS_2027,
  STANDARD_DEDUCTIONS_2027,
} from "./stateTaxData2027.js";

/**
 * Helper to create identical tax brackets for all filing statuses (Flat Tax).
 */
const createFlatTaxBrackets = (rate) => {
  const brackets = [{ bracketStart: 0, rate }];
  return {
    [FilingStatusEnum.SINGLE.name]: brackets,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: brackets,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: brackets,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: brackets,
  };
};

const STATE_STANDARD_DEDUCTION_AMOUNTS_2026 = {
  [JurisdictionEnum.ALABAMA.name]: {
    [FilingStatusEnum.SINGLE.name]: 3000,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 8500,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 4250,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 5200,
  },
  [JurisdictionEnum.ARIZONA.name]: FEDERAL_STANDARD_DEDUCTIONS[2026],
  [JurisdictionEnum.ARKANSAS.name]: {
    [FilingStatusEnum.SINGLE.name]: 2470,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 4940,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 2470,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 2470,
  },
  [JurisdictionEnum.CALIFORNIA.name]: {
    [FilingStatusEnum.SINGLE.name]: 5900,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 11800,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 5900,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 11800,
  },
  [JurisdictionEnum.COLORADO.name]: FEDERAL_STANDARD_DEDUCTIONS[2026],
  [JurisdictionEnum.CONNECTICUT.name]: {
    [FilingStatusEnum.SINGLE.name]: 0,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 0,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 0,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 0,
  },
  // otr.cfo.dc.gov: Notice of Oct. 1, 2026, Tax Changes
  [JurisdictionEnum.DISTRICT_OF_COLUMBIA.name]: {
    [FilingStatusEnum.SINGLE.name]: 15000,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 30000,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 15000,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 22500,
  },
  [JurisdictionEnum.DELAWARE.name]: {
    [FilingStatusEnum.SINGLE.name]: 3250,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 6500,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 3250,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 3250,
  },
  [JurisdictionEnum.GEORGIA.name]: {
    [FilingStatusEnum.SINGLE.name]: 15000,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 30000,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 15000,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 15000,
  },
  [JurisdictionEnum.HAWAII.name]: {
    [FilingStatusEnum.SINGLE.name]: 8000,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 16000,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 8000,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 12000,
  },
  [JurisdictionEnum.IDAHO.name]: FEDERAL_STANDARD_DEDUCTIONS[2026],
  [JurisdictionEnum.ILLINOIS.name]: {
    [FilingStatusEnum.SINGLE.name]: 0,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 0,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 0,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 0,
  },
  [JurisdictionEnum.INDIANA.name]: {
    [FilingStatusEnum.SINGLE.name]: 0,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 0,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 0,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 0,
  },
  [JurisdictionEnum.IOWA.name]: FEDERAL_STANDARD_DEDUCTIONS[2026],
  [JurisdictionEnum.KANSAS.name]: {
    [FilingStatusEnum.SINGLE.name]: 3605,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 8240,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 4120,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 6180,
  },
  [JurisdictionEnum.KENTUCKY.name]: {
    [FilingStatusEnum.SINGLE.name]: 3360,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 3360,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 3360,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 3360,
  },
  [JurisdictionEnum.LOUISIANA.name]: {
    [FilingStatusEnum.SINGLE.name]: 12838,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 25676,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 12838,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 25676,
  },
  [JurisdictionEnum.MAINE.name]: {
    [FilingStatusEnum.SINGLE.name]: 15700,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 31400,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 15700,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 23550,
  },
  [JurisdictionEnum.MARYLAND.name]: {
    [FilingStatusEnum.SINGLE.name]: 3350,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 6700,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 3350,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 6700,
  },
  [JurisdictionEnum.MASSACHUSETTS.name]: {
    [FilingStatusEnum.SINGLE.name]: 0,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 0,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 0,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 0,
  },
  [JurisdictionEnum.MICHIGAN.name]: {
    [FilingStatusEnum.SINGLE.name]: 0,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 0,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 0,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 0,
  },
  [JurisdictionEnum.MINNESOTA.name]: {
    [FilingStatusEnum.SINGLE.name]: 15300,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 30600,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 15300,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 23000,
  },
  [JurisdictionEnum.MISSISSIPPI.name]: {
    [FilingStatusEnum.SINGLE.name]: 2300,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 4600,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 2300,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 3400,
  },
  [JurisdictionEnum.MISSOURI.name]: FEDERAL_STANDARD_DEDUCTIONS[2026],
  [JurisdictionEnum.MONTANA.name]: FEDERAL_STANDARD_DEDUCTIONS[2026],
  [JurisdictionEnum.NEBRASKA.name]: {
    [FilingStatusEnum.SINGLE.name]: 8850,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 17700,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 8850,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 12950,
  },
  [JurisdictionEnum.NEW_JERSEY.name]: {
    [FilingStatusEnum.SINGLE.name]: 0,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 0,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 0,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 0,
  },
  [JurisdictionEnum.NEW_MEXICO.name]: FEDERAL_STANDARD_DEDUCTIONS[2026],
  [JurisdictionEnum.NEW_YORK.name]: {
    [FilingStatusEnum.SINGLE.name]: 8000,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 16050,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 8000,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 11200,
  },
  [JurisdictionEnum.NORTH_CAROLINA.name]: {
    [FilingStatusEnum.SINGLE.name]: 12750,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 25500,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 12750,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 19125,
  },
  [JurisdictionEnum.NORTH_DAKOTA.name]: FEDERAL_STANDARD_DEDUCTIONS[2026],
  [JurisdictionEnum.OHIO.name]: {
    [FilingStatusEnum.SINGLE.name]: 0,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 0,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 0,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 0,
  },
  [JurisdictionEnum.OKLAHOMA.name]: {
    [FilingStatusEnum.SINGLE.name]: 6350,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 12700,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 6350,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 9350,
  },
  [JurisdictionEnum.OREGON.name]: {
    [FilingStatusEnum.SINGLE.name]: 2910,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 5820,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 2910,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 4695,
  },
  [JurisdictionEnum.PENNSYLVANIA.name]: {
    [FilingStatusEnum.SINGLE.name]: 0,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 0,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 0,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 0,
  },
  [JurisdictionEnum.RHODE_ISLAND.name]: {
    [FilingStatusEnum.SINGLE.name]: 11200,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 22400,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 11200,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 16800,
  },
  [JurisdictionEnum.SOUTH_CAROLINA.name]: {
    [FilingStatusEnum.SINGLE.name]: 15000,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 30000,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 15000,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 22500,
  },
  [JurisdictionEnum.UTAH.name]: FEDERAL_STANDARD_DEDUCTIONS[2026],
  [JurisdictionEnum.VERMONT.name]: {
    [FilingStatusEnum.SINGLE.name]: 7850,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 15700,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 7850,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 11800,
  },
  [JurisdictionEnum.VIRGINIA.name]: {
    [FilingStatusEnum.SINGLE.name]: 8750,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 17500,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 8750,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 8750,
  },
  [JurisdictionEnum.WEST_VIRGINIA.name]: {
    [FilingStatusEnum.SINGLE.name]: 0,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 0,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 0,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 0,
  },
  [JurisdictionEnum.WISCONSIN.name]: {
    [FilingStatusEnum.SINGLE.name]: 13960,
    [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: 25840,
    [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: 12280,
    [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: 18030,
  },
};

/**
 * Per state: `income_tax_brackets` for 2026 and two average rates used for every
 * tax year, from Tax Foundation tables:
 * - `property_tax_rate`: tax paid on owner-occupied homes as a share of their
 *   value in 2024 (Facts & Figures 2026, Table 33, from Census data)
 * - `sales_tax_rate`: state plus average local rate, July 2026 ("State and
 *   Local Sales Tax Rates, Midyear 2026")
 */
const STATE_TAX_DATA_2026 = {
  [JurisdictionEnum.ALABAMA.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 3000, rate: 0.05 },
        { bracketStart: 500, rate: 0.04 },
        { bracketStart: 0, rate: 0.02 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 6000, rate: 0.05 },
        { bracketStart: 1000, rate: 0.04 },
        { bracketStart: 0, rate: 0.02 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 3000, rate: 0.05 },
        { bracketStart: 500, rate: 0.04 },
        { bracketStart: 0, rate: 0.02 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 3000, rate: 0.05 },
        { bracketStart: 500, rate: 0.04 },
        { bracketStart: 0, rate: 0.02 },
      ],
    },
    property_tax_rate: 0.0037,
    sales_tax_rate: 0.0946,
  },
  [JurisdictionEnum.ALASKA.name]: {
    income_tax_brackets: null,
    property_tax_rate: 0.0094,
    sales_tax_rate: 0.0182,
  },
  [JurisdictionEnum.ARIZONA.name]: {
    income_tax_brackets: createFlatTaxBrackets(0.025),
    property_tax_rate: 0.0048,
    sales_tax_rate: 0.0854,
  },
  [JurisdictionEnum.ARKANSAS.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 27200, rate: 0.037 },
        { bracketStart: 16500, rate: 0.034 },
        { bracketStart: 11500, rate: 0.03 },
        { bracketStart: 5800, rate: 0.02 },
        { bracketStart: 0, rate: 0 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 27200, rate: 0.037 },
        { bracketStart: 16500, rate: 0.034 },
        { bracketStart: 11500, rate: 0.03 },
        { bracketStart: 5800, rate: 0.02 },
        { bracketStart: 0, rate: 0 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 27200, rate: 0.037 },
        { bracketStart: 16500, rate: 0.034 },
        { bracketStart: 11500, rate: 0.03 },
        { bracketStart: 5800, rate: 0.02 },
        { bracketStart: 0, rate: 0 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 27200, rate: 0.037 },
        { bracketStart: 16500, rate: 0.034 },
        { bracketStart: 11500, rate: 0.03 },
        { bracketStart: 5800, rate: 0.02 },
        { bracketStart: 0, rate: 0 },
      ],
    },
    property_tax_rate: 0.0056,
    sales_tax_rate: 0.0948,
  },
  [JurisdictionEnum.CALIFORNIA.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 1000000, rate: 0.133 },
        { bracketStart: 768213, rate: 0.123 },
        { bracketStart: 460927, rate: 0.113 },
        { bracketStart: 384109, rate: 0.103 },
        { bracketStart: 75197, rate: 0.093 },
        { bracketStart: 59498, rate: 0.08 },
        { bracketStart: 42861, rate: 0.06 },
        { bracketStart: 27157, rate: 0.04 },
        { bracketStart: 11456, rate: 0.02 },
        { bracketStart: 0, rate: 0.01 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 1536426, rate: 0.133 },
        { bracketStart: 1000000, rate: 0.123 },
        { bracketStart: 921854, rate: 0.113 },
        { bracketStart: 768218, rate: 0.103 },
        { bracketStart: 150394, rate: 0.093 },
        { bracketStart: 118996, rate: 0.08 },
        { bracketStart: 85722, rate: 0.06 },
        { bracketStart: 54314, rate: 0.04 },
        { bracketStart: 22912, rate: 0.02 },
        { bracketStart: 0, rate: 0.01 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 1000000, rate: 0.133 },
        { bracketStart: 768213, rate: 0.123 },
        { bracketStart: 460927, rate: 0.113 },
        { bracketStart: 384109, rate: 0.103 },
        { bracketStart: 75197, rate: 0.093 },
        { bracketStart: 59498, rate: 0.08 },
        { bracketStart: 42861, rate: 0.06 },
        { bracketStart: 27157, rate: 0.04 },
        { bracketStart: 11456, rate: 0.02 },
        { bracketStart: 0, rate: 0.01 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 1044771, rate: 0.133 },
        { bracketStart: 1000000, rate: 0.123 },
        { bracketStart: 626864, rate: 0.113 },
        { bracketStart: 522385, rate: 0.103 },
        { bracketStart: 102356, rate: 0.093 },
        { bracketStart: 86654, rate: 0.08 },
        { bracketStart: 70018, rate: 0.06 },
        { bracketStart: 54316, rate: 0.04 },
        { bracketStart: 22927, rate: 0.02 },
        { bracketStart: 0, rate: 0.01 },
      ],
    },
    property_tax_rate: 0.007,
    sales_tax_rate: 0.0903,
  },
  [JurisdictionEnum.COLORADO.name]: {
    income_tax_brackets: createFlatTaxBrackets(0.044),
    property_tax_rate: 0.005,
    sales_tax_rate: 0.0789,
  },
  [JurisdictionEnum.CONNECTICUT.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 500000, rate: 0.0699 },
        { bracketStart: 250000, rate: 0.069 },
        { bracketStart: 200000, rate: 0.065 },
        { bracketStart: 100000, rate: 0.06 },
        { bracketStart: 50000, rate: 0.055 },
        { bracketStart: 10000, rate: 0.045 },
        { bracketStart: 0, rate: 0.02 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 1000000, rate: 0.0699 },
        { bracketStart: 500000, rate: 0.069 },
        { bracketStart: 400000, rate: 0.065 },
        { bracketStart: 200000, rate: 0.06 },
        { bracketStart: 100000, rate: 0.055 },
        { bracketStart: 20000, rate: 0.045 },
        { bracketStart: 0, rate: 0.02 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 500000, rate: 0.0699 },
        { bracketStart: 250000, rate: 0.069 },
        { bracketStart: 200000, rate: 0.065 },
        { bracketStart: 100000, rate: 0.06 },
        { bracketStart: 50000, rate: 0.055 },
        { bracketStart: 10000, rate: 0.045 },
        { bracketStart: 0, rate: 0.02 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 800000, rate: 0.0699 },
        { bracketStart: 400000, rate: 0.069 },
        { bracketStart: 320000, rate: 0.065 },
        { bracketStart: 160000, rate: 0.06 },
        { bracketStart: 80000, rate: 0.055 },
        { bracketStart: 16000, rate: 0.045 },
        { bracketStart: 0, rate: 0.02 },
      ],
    },
    property_tax_rate: 0.0154,
    sales_tax_rate: 0.0635,
  },
  [JurisdictionEnum.DISTRICT_OF_COLUMBIA.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 1000000, rate: 0.1075 },
        { bracketStart: 500000, rate: 0.0975 },
        { bracketStart: 250000, rate: 0.0925 },
        { bracketStart: 60000, rate: 0.085 },
        { bracketStart: 40000, rate: 0.065 },
        { bracketStart: 10000, rate: 0.06 },
        { bracketStart: 0, rate: 0.04 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 1000000, rate: 0.1075 },
        { bracketStart: 500000, rate: 0.0975 },
        { bracketStart: 250000, rate: 0.0925 },
        { bracketStart: 60000, rate: 0.085 },
        { bracketStart: 40000, rate: 0.065 },
        { bracketStart: 10000, rate: 0.06 },
        { bracketStart: 0, rate: 0.04 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 1000000, rate: 0.1075 },
        { bracketStart: 500000, rate: 0.0975 },
        { bracketStart: 250000, rate: 0.0925 },
        { bracketStart: 60000, rate: 0.085 },
        { bracketStart: 40000, rate: 0.065 },
        { bracketStart: 10000, rate: 0.06 },
        { bracketStart: 0, rate: 0.04 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 1000000, rate: 0.1075 },
        { bracketStart: 500000, rate: 0.0975 },
        { bracketStart: 250000, rate: 0.0925 },
        { bracketStart: 60000, rate: 0.085 },
        { bracketStart: 40000, rate: 0.065 },
        { bracketStart: 10000, rate: 0.06 },
        { bracketStart: 0, rate: 0.04 },
      ],
    },
    property_tax_rate: 0.006,
    sales_tax_rate: 0.06,
  },
  [JurisdictionEnum.DELAWARE.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 60000, rate: 0.066 },
        { bracketStart: 25000, rate: 0.0555 },
        { bracketStart: 20000, rate: 0.052 },
        { bracketStart: 10000, rate: 0.048 },
        { bracketStart: 5000, rate: 0.039 },
        { bracketStart: 2000, rate: 0.022 },
        { bracketStart: 0, rate: 0 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 60000, rate: 0.066 },
        { bracketStart: 25000, rate: 0.0555 },
        { bracketStart: 20000, rate: 0.052 },
        { bracketStart: 10000, rate: 0.048 },
        { bracketStart: 5000, rate: 0.039 },
        { bracketStart: 2000, rate: 0.022 },
        { bracketStart: 0, rate: 0 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 60000, rate: 0.066 },
        { bracketStart: 25000, rate: 0.0555 },
        { bracketStart: 20000, rate: 0.052 },
        { bracketStart: 10000, rate: 0.048 },
        { bracketStart: 5000, rate: 0.039 },
        { bracketStart: 2000, rate: 0.022 },
        { bracketStart: 0, rate: 0 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 60000, rate: 0.066 },
        { bracketStart: 25000, rate: 0.0555 },
        { bracketStart: 20000, rate: 0.052 },
        { bracketStart: 10000, rate: 0.048 },
        { bracketStart: 5000, rate: 0.039 },
        { bracketStart: 2000, rate: 0.022 },
        { bracketStart: 0, rate: 0 },
      ],
    },
    property_tax_rate: 0.0054,
    sales_tax_rate: 0,
  },
  [JurisdictionEnum.FLORIDA.name]: {
    income_tax_brackets: null,
    property_tax_rate: 0.0078,
    sales_tax_rate: 0.0698,
  },
  [JurisdictionEnum.GEORGIA.name]: {
    income_tax_brackets: createFlatTaxBrackets(0.0499),
    property_tax_rate: 0.0079,
    sales_tax_rate: 0.0756,
  },
  [JurisdictionEnum.HAWAII.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 325000, rate: 0.11 },
        { bracketStart: 275000, rate: 0.1 },
        { bracketStart: 225000, rate: 0.09 },
        { bracketStart: 175000, rate: 0.0825 },
        { bracketStart: 125000, rate: 0.079 },
        { bracketStart: 48000, rate: 0.076 },
        { bracketStart: 36000, rate: 0.072 },
        { bracketStart: 24000, rate: 0.068 },
        { bracketStart: 19200, rate: 0.064 },
        { bracketStart: 14400, rate: 0.055 },
        { bracketStart: 9600, rate: 0.032 },
        { bracketStart: 0, rate: 0.014 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 650000, rate: 0.11 },
        { bracketStart: 550000, rate: 0.1 },
        { bracketStart: 450000, rate: 0.09 },
        { bracketStart: 350000, rate: 0.0825 },
        { bracketStart: 250000, rate: 0.079 },
        { bracketStart: 96000, rate: 0.076 },
        { bracketStart: 72000, rate: 0.072 },
        { bracketStart: 48000, rate: 0.068 },
        { bracketStart: 38400, rate: 0.064 },
        { bracketStart: 28800, rate: 0.055 },
        { bracketStart: 19200, rate: 0.032 },
        { bracketStart: 0, rate: 0.014 },
      ],
      // MFS is same as Single
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 325000, rate: 0.11 },
        { bracketStart: 275000, rate: 0.1 },
        { bracketStart: 225000, rate: 0.09 },
        { bracketStart: 175000, rate: 0.0825 },
        { bracketStart: 125000, rate: 0.079 },
        { bracketStart: 48000, rate: 0.076 },
        { bracketStart: 36000, rate: 0.072 },
        { bracketStart: 24000, rate: 0.068 },
        { bracketStart: 19200, rate: 0.064 },
        { bracketStart: 14400, rate: 0.055 },
        { bracketStart: 9600, rate: 0.032 },
        { bracketStart: 0, rate: 0.014 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 487500, rate: 0.11 },
        { bracketStart: 412500, rate: 0.1 },
        { bracketStart: 337500, rate: 0.09 },
        { bracketStart: 262500, rate: 0.0825 },
        { bracketStart: 187500, rate: 0.079 },
        { bracketStart: 72000, rate: 0.076 },
        { bracketStart: 54000, rate: 0.072 },
        { bracketStart: 36000, rate: 0.068 },
        { bracketStart: 28800, rate: 0.064 },
        { bracketStart: 21600, rate: 0.055 },
        { bracketStart: 14400, rate: 0.032 },
        { bracketStart: 0, rate: 0.014 },
      ],
    },
    property_tax_rate: 0.0029,
    sales_tax_rate: 0.045,
  },
  [JurisdictionEnum.IDAHO.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 4811, rate: 0.053 },
        { bracketStart: 0, rate: 0 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 9622, rate: 0.053 },
        { bracketStart: 0, rate: 0 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 4811, rate: 0.053 },
        { bracketStart: 0, rate: 0 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 9622, rate: 0.053 },
        { bracketStart: 0, rate: 0 },
      ],
    },
    property_tax_rate: 0.005,
    sales_tax_rate: 0.0603,
  },
  [JurisdictionEnum.ILLINOIS.name]: {
    income_tax_brackets: createFlatTaxBrackets(0.0495),
    property_tax_rate: 0.0188,
    sales_tax_rate: 0.0898,
  },
  [JurisdictionEnum.INDIANA.name]: {
    income_tax_brackets: createFlatTaxBrackets(0.0295),
    property_tax_rate: 0.0076,
    sales_tax_rate: 0.07,
  },
  [JurisdictionEnum.IOWA.name]: {
    income_tax_brackets: createFlatTaxBrackets(0.038),
    property_tax_rate: 0.0133,
    sales_tax_rate: 0.0694,
  },
  [JurisdictionEnum.KANSAS.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 23000, rate: 0.0558 },
        { bracketStart: 0, rate: 0.052 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 46000, rate: 0.0558 },
        { bracketStart: 0, rate: 0.052 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 23000, rate: 0.0558 },
        { bracketStart: 0, rate: 0.052 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 23000, rate: 0.0558 },
        { bracketStart: 0, rate: 0.052 },
      ],
    },
    property_tax_rate: 0.0121,
    sales_tax_rate: 0.0871,
  },
  [JurisdictionEnum.KENTUCKY.name]: {
    income_tax_brackets: createFlatTaxBrackets(0.035),
    property_tax_rate: 0.0074,
    sales_tax_rate: 0.06,
  },
  [JurisdictionEnum.LOUISIANA.name]: {
    income_tax_brackets: createFlatTaxBrackets(0.03),
    property_tax_rate: 0.0055,
    sales_tax_rate: 0.1013,
  },
  [JurisdictionEnum.MAINE.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 1000000, rate: 0.0915 },
        { bracketStart: 64850, rate: 0.0715 },
        { bracketStart: 27400, rate: 0.0675 },
        { bracketStart: 0, rate: 0.058 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 1500000, rate: 0.0915 },
        { bracketStart: 129750, rate: 0.0715 },
        { bracketStart: 54850, rate: 0.0675 },
        { bracketStart: 0, rate: 0.058 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 750000, rate: 0.0915 },
        { bracketStart: 64850, rate: 0.0715 },
        { bracketStart: 27400, rate: 0.0675 },
        { bracketStart: 0, rate: 0.058 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 1500000, rate: 0.0915 },
        { bracketStart: 97300, rate: 0.0715 },
        { bracketStart: 41100, rate: 0.0675 },
        { bracketStart: 0, rate: 0.058 },
      ],
    },
    property_tax_rate: 0.0098,
    sales_tax_rate: 0.055,
  },
  [JurisdictionEnum.MARYLAND.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 1000000, rate: 0.065 },
        { bracketStart: 500000, rate: 0.0625 },
        { bracketStart: 250000, rate: 0.0575 },
        { bracketStart: 150000, rate: 0.055 },
        { bracketStart: 125000, rate: 0.0525 },
        { bracketStart: 100000, rate: 0.05 },
        { bracketStart: 3000, rate: 0.0475 },
        { bracketStart: 2000, rate: 0.04 },
        { bracketStart: 1000, rate: 0.03 },
        { bracketStart: 0, rate: 0.02 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 1200000, rate: 0.065 },
        { bracketStart: 600000, rate: 0.0625 },
        { bracketStart: 300000, rate: 0.0575 },
        { bracketStart: 225000, rate: 0.055 },
        { bracketStart: 175000, rate: 0.0525 },
        { bracketStart: 150000, rate: 0.05 },
        { bracketStart: 3000, rate: 0.0475 },
        { bracketStart: 2000, rate: 0.04 },
        { bracketStart: 1000, rate: 0.03 },
        { bracketStart: 0, rate: 0.02 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 1000000, rate: 0.065 },
        { bracketStart: 500000, rate: 0.0625 },
        { bracketStart: 250000, rate: 0.0575 },
        { bracketStart: 150000, rate: 0.055 },
        { bracketStart: 125000, rate: 0.0525 },
        { bracketStart: 100000, rate: 0.05 },
        { bracketStart: 3000, rate: 0.0475 },
        { bracketStart: 2000, rate: 0.04 },
        { bracketStart: 1000, rate: 0.03 },
        { bracketStart: 0, rate: 0.02 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 1200000, rate: 0.065 },
        { bracketStart: 600000, rate: 0.0625 },
        { bracketStart: 300000, rate: 0.0575 },
        { bracketStart: 225000, rate: 0.055 },
        { bracketStart: 175000, rate: 0.0525 },
        { bracketStart: 150000, rate: 0.05 },
        { bracketStart: 3000, rate: 0.0475 },
        { bracketStart: 2000, rate: 0.04 },
        { bracketStart: 1000, rate: 0.03 },
        { bracketStart: 0, rate: 0.02 },
      ],
    },
    property_tax_rate: 0.0092,
    sales_tax_rate: 0.06,
  },
  [JurisdictionEnum.MASSACHUSETTS.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 1107750, rate: 0.09 },
        { bracketStart: 0, rate: 0.05 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 1107750, rate: 0.09 },
        { bracketStart: 0, rate: 0.05 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 1107750, rate: 0.09 },
        { bracketStart: 0, rate: 0.05 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 1107750, rate: 0.09 },
        { bracketStart: 0, rate: 0.05 },
      ],
    },
    property_tax_rate: 0.01,
    sales_tax_rate: 0.0625,
  },
  [JurisdictionEnum.MICHIGAN.name]: {
    income_tax_brackets: createFlatTaxBrackets(0.0425),
    property_tax_rate: 0.0119,
    sales_tax_rate: 0.06,
  },
  [JurisdictionEnum.MINNESOTA.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 203150, rate: 0.0985 },
        { bracketStart: 109430, rate: 0.0785 },
        { bracketStart: 33310, rate: 0.068 },
        { bracketStart: 0, rate: 0.0535 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 337930, rate: 0.0985 },
        { bracketStart: 193480, rate: 0.0785 },
        { bracketStart: 48700, rate: 0.068 },
        { bracketStart: 0, rate: 0.0535 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 168965, rate: 0.0985 },
        { bracketStart: 96740, rate: 0.0785 },
        { bracketStart: 24350, rate: 0.068 },
        { bracketStart: 0, rate: 0.0535 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 270060, rate: 0.0985 },
        { bracketStart: 164800, rate: 0.0785 },
        { bracketStart: 41010, rate: 0.068 },
        { bracketStart: 0, rate: 0.0535 },
      ],
    },
    property_tax_rate: 0.01,
    sales_tax_rate: 0.0814,
  },
  [JurisdictionEnum.MISSISSIPPI.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 10000, rate: 0.04 },
        { bracketStart: 0, rate: 0 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 10000, rate: 0.04 },
        { bracketStart: 0, rate: 0 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 10000, rate: 0.04 },
        { bracketStart: 0, rate: 0 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 10000, rate: 0.04 },
        { bracketStart: 0, rate: 0 },
      ],
    },
    property_tax_rate: 0.0058,
    sales_tax_rate: 0.0706,
  },
  [JurisdictionEnum.MISSOURI.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 9436, rate: 0.047 },
        { bracketStart: 8088, rate: 0.045 },
        { bracketStart: 6740, rate: 0.04 },
        { bracketStart: 5392, rate: 0.035 },
        { bracketStart: 4044, rate: 0.03 },
        { bracketStart: 2696, rate: 0.025 },
        { bracketStart: 1348, rate: 0.02 },
        { bracketStart: 0, rate: 0 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 9436, rate: 0.047 },
        { bracketStart: 8088, rate: 0.045 },
        { bracketStart: 6740, rate: 0.04 },
        { bracketStart: 5392, rate: 0.035 },
        { bracketStart: 4044, rate: 0.03 },
        { bracketStart: 2696, rate: 0.025 },
        { bracketStart: 1348, rate: 0.02 },
        { bracketStart: 0, rate: 0 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 9436, rate: 0.047 },
        { bracketStart: 8088, rate: 0.045 },
        { bracketStart: 6740, rate: 0.04 },
        { bracketStart: 5392, rate: 0.035 },
        { bracketStart: 4044, rate: 0.03 },
        { bracketStart: 2696, rate: 0.025 },
        { bracketStart: 1348, rate: 0.02 },
        { bracketStart: 0, rate: 0 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 9436, rate: 0.047 },
        { bracketStart: 8088, rate: 0.045 },
        { bracketStart: 6740, rate: 0.04 },
        { bracketStart: 5392, rate: 0.035 },
        { bracketStart: 4044, rate: 0.03 },
        { bracketStart: 2696, rate: 0.025 },
        { bracketStart: 1348, rate: 0.02 },
        { bracketStart: 0, rate: 0 },
      ],
    },
    property_tax_rate: 0.0089,
    sales_tax_rate: 0.0844,
  },
  [JurisdictionEnum.MONTANA.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 47500, rate: 0.0565 },
        { bracketStart: 0, rate: 0.047 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 95000, rate: 0.0565 },
        { bracketStart: 0, rate: 0.047 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 47500, rate: 0.0565 },
        { bracketStart: 0, rate: 0.047 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 71250, rate: 0.0565 },
        { bracketStart: 0, rate: 0.047 },
      ],
    },
    property_tax_rate: 0.0061,
    sales_tax_rate: 0,
  },
  [JurisdictionEnum.NEBRASKA.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 24760, rate: 0.0455 },
        { bracketStart: 4130, rate: 0.0351 },
        { bracketStart: 0, rate: 0.0246 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 49530, rate: 0.0455 },
        { bracketStart: 8250, rate: 0.0351 },
        { bracketStart: 0, rate: 0.0246 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 24760, rate: 0.0455 },
        { bracketStart: 4130, rate: 0.0351 },
        { bracketStart: 0, rate: 0.0246 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 39620, rate: 0.0455 },
        { bracketStart: 7700, rate: 0.0351 },
        { bracketStart: 0, rate: 0.0246 },
      ],
    },
    property_tax_rate: 0.0144,
    sales_tax_rate: 0.0698,
  },
  [JurisdictionEnum.NEVADA.name]: {
    income_tax_brackets: null,
    property_tax_rate: 0.005,
    sales_tax_rate: 0.0824,
  },
  [JurisdictionEnum.NEW_HAMPSHIRE.name]: {
    income_tax_brackets: null,
    property_tax_rate: 0.015,
    sales_tax_rate: 0,
  },
  [JurisdictionEnum.NEW_JERSEY.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 1000000, rate: 0.1075 },
        { bracketStart: 500000, rate: 0.0897 },
        { bracketStart: 75000, rate: 0.0637 },
        { bracketStart: 40000, rate: 0.05525 },
        { bracketStart: 35000, rate: 0.035 },
        { bracketStart: 20000, rate: 0.0175 },
        { bracketStart: 0, rate: 0.014 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 1000000, rate: 0.1075 },
        { bracketStart: 500000, rate: 0.0897 },
        { bracketStart: 150000, rate: 0.0637 },
        { bracketStart: 80000, rate: 0.05525 },
        { bracketStart: 70000, rate: 0.035 },
        { bracketStart: 50000, rate: 0.0245 },
        { bracketStart: 20000, rate: 0.0175 },
        { bracketStart: 0, rate: 0.014 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 1000000, rate: 0.1075 },
        { bracketStart: 500000, rate: 0.0897 },
        { bracketStart: 75000, rate: 0.0637 },
        { bracketStart: 40000, rate: 0.05525 },
        { bracketStart: 35000, rate: 0.035 },
        { bracketStart: 20000, rate: 0.0175 },
        { bracketStart: 0, rate: 0.014 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 1000000, rate: 0.1075 },
        { bracketStart: 500000, rate: 0.0897 },
        { bracketStart: 150000, rate: 0.0637 },
        { bracketStart: 80000, rate: 0.05525 },
        { bracketStart: 70000, rate: 0.035 },
        { bracketStart: 50000, rate: 0.0245 },
        { bracketStart: 20000, rate: 0.0175 },
        { bracketStart: 0, rate: 0.014 },
      ],
    },
    property_tax_rate: 0.0188,
    sales_tax_rate: 0.066,
  },
  [JurisdictionEnum.NEW_MEXICO.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 210000, rate: 0.059 },
        { bracketStart: 66500, rate: 0.049 },
        { bracketStart: 33500, rate: 0.047 },
        { bracketStart: 16500, rate: 0.043 },
        { bracketStart: 5500, rate: 0.032 },
        { bracketStart: 0, rate: 0.015 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 315000, rate: 0.059 },
        { bracketStart: 100000, rate: 0.049 },
        { bracketStart: 50000, rate: 0.047 },
        { bracketStart: 25000, rate: 0.043 },
        { bracketStart: 8000, rate: 0.032 },
        { bracketStart: 0, rate: 0.015 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 157500, rate: 0.059 },
        { bracketStart: 50000, rate: 0.049 },
        { bracketStart: 25000, rate: 0.047 },
        { bracketStart: 12500, rate: 0.043 },
        { bracketStart: 4000, rate: 0.032 },
        { bracketStart: 0, rate: 0.015 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 315000, rate: 0.059 },
        { bracketStart: 100000, rate: 0.049 },
        { bracketStart: 50000, rate: 0.047 },
        { bracketStart: 25000, rate: 0.043 },
        { bracketStart: 8000, rate: 0.032 },
        { bracketStart: 0, rate: 0.015 },
      ],
    },
    property_tax_rate: 0.0063,
    sales_tax_rate: 0.0768,
  },
  [JurisdictionEnum.NEW_YORK.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 25000000, rate: 0.109 },
        { bracketStart: 5000000, rate: 0.103 },
        { bracketStart: 1077550, rate: 0.0965 },
        { bracketStart: 215400, rate: 0.0685 },
        { bracketStart: 80650, rate: 0.059 },
        { bracketStart: 13900, rate: 0.054 },
        { bracketStart: 11700, rate: 0.0515 },
        { bracketStart: 8500, rate: 0.044 },
        { bracketStart: 0, rate: 0.039 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 25000000, rate: 0.109 },
        { bracketStart: 5000000, rate: 0.103 },
        { bracketStart: 2155350, rate: 0.0965 },
        { bracketStart: 323200, rate: 0.0685 },
        { bracketStart: 161550, rate: 0.059 },
        { bracketStart: 27900, rate: 0.054 },
        { bracketStart: 23600, rate: 0.0515 },
        { bracketStart: 17150, rate: 0.044 },
        { bracketStart: 0, rate: 0.039 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 25000000, rate: 0.109 },
        { bracketStart: 5000000, rate: 0.103 },
        { bracketStart: 1077550, rate: 0.0965 },
        { bracketStart: 215400, rate: 0.0685 },
        { bracketStart: 80650, rate: 0.059 },
        { bracketStart: 13900, rate: 0.054 },
        { bracketStart: 11700, rate: 0.0515 },
        { bracketStart: 8500, rate: 0.044 },
        { bracketStart: 0, rate: 0.039 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 25000000, rate: 0.109 },
        { bracketStart: 5000000, rate: 0.103 },
        { bracketStart: 1616450, rate: 0.0965 },
        { bracketStart: 269300, rate: 0.0685 },
        { bracketStart: 107650, rate: 0.059 },
        { bracketStart: 20900, rate: 0.054 },
        { bracketStart: 17650, rate: 0.0515 },
        { bracketStart: 12800, rate: 0.044 },
        { bracketStart: 0, rate: 0.039 },
      ],
    },
    property_tax_rate: 0.013,
    sales_tax_rate: 0.0854,
  },
  [JurisdictionEnum.NORTH_CAROLINA.name]: {
    income_tax_brackets: createFlatTaxBrackets(0.0399),
    property_tax_rate: 0.0066,
    sales_tax_rate: 0.071,
  },
  [JurisdictionEnum.NORTH_DAKOTA.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 250400, rate: 0.025 },
        { bracketStart: 49575, rate: 0.0195 },
        { bracketStart: 0, rate: 0 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 304850, rate: 0.025 },
        { bracketStart: 82800, rate: 0.0195 },
        { bracketStart: 0, rate: 0 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 152425, rate: 0.025 },
        { bracketStart: 41400, rate: 0.0195 },
        { bracketStart: 0, rate: 0 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 277600, rate: 0.025 },
        { bracketStart: 66400, rate: 0.0195 },
        { bracketStart: 0, rate: 0 },
      ],
    },
    property_tax_rate: 0.0092,
    sales_tax_rate: 0.0709,
  },
  [JurisdictionEnum.OHIO.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 26050, rate: 0.0275 },
        { bracketStart: 0, rate: 0 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 26050, rate: 0.0275 },
        { bracketStart: 0, rate: 0 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 26050, rate: 0.0275 },
        { bracketStart: 0, rate: 0 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 26050, rate: 0.0275 },
        { bracketStart: 0, rate: 0 },
      ],
    },
    property_tax_rate: 0.0136,
    sales_tax_rate: 0.0729,
  },
  [JurisdictionEnum.OKLAHOMA.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 7200, rate: 0.045 },
        { bracketStart: 4900, rate: 0.035 },
        { bracketStart: 3750, rate: 0.025 },
        { bracketStart: 0, rate: 0 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 14400, rate: 0.045 },
        { bracketStart: 9800, rate: 0.035 },
        { bracketStart: 7500, rate: 0.025 },
        { bracketStart: 0, rate: 0 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 7200, rate: 0.045 },
        { bracketStart: 4900, rate: 0.035 },
        { bracketStart: 3750, rate: 0.025 },
        { bracketStart: 0, rate: 0 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 14400, rate: 0.045 },
        { bracketStart: 9800, rate: 0.035 },
        { bracketStart: 7500, rate: 0.025 },
        { bracketStart: 0, rate: 0 },
      ],
    },
    property_tax_rate: 0.0079,
    sales_tax_rate: 0.0906,
  },
  [JurisdictionEnum.OREGON.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 125000, rate: 0.099 },
        { bracketStart: 11400, rate: 0.0875 },
        { bracketStart: 4550, rate: 0.0675 },
        { bracketStart: 0, rate: 0.0475 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 250000, rate: 0.099 },
        { bracketStart: 22800, rate: 0.0875 },
        { bracketStart: 9100, rate: 0.0675 },
        { bracketStart: 0, rate: 0.0475 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 125000, rate: 0.099 },
        { bracketStart: 11400, rate: 0.0875 },
        { bracketStart: 4550, rate: 0.0675 },
        { bracketStart: 0, rate: 0.0475 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 250000, rate: 0.099 },
        { bracketStart: 22800, rate: 0.0875 },
        { bracketStart: 9100, rate: 0.0675 },
        { bracketStart: 0, rate: 0.0475 },
      ],
    },
    property_tax_rate: 0.0081,
    sales_tax_rate: 0,
  },
  [JurisdictionEnum.PENNSYLVANIA.name]: {
    income_tax_brackets: createFlatTaxBrackets(0.0307),
    property_tax_rate: 0.0126,
    sales_tax_rate: 0.0634,
  },
  [JurisdictionEnum.RHODE_ISLAND.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 186450, rate: 0.0599 },
        { bracketStart: 82050, rate: 0.0475 },
        { bracketStart: 0, rate: 0.0375 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 186450, rate: 0.0599 },
        { bracketStart: 82050, rate: 0.0475 },
        { bracketStart: 0, rate: 0.0375 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 186450, rate: 0.0599 },
        { bracketStart: 82050, rate: 0.0475 },
        { bracketStart: 0, rate: 0.0375 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 186450, rate: 0.0599 },
        { bracketStart: 82050, rate: 0.0475 },
        { bracketStart: 0, rate: 0.0375 },
      ],
    },
    property_tax_rate: 0.0112,
    sales_tax_rate: 0.07,
  },
  [JurisdictionEnum.SOUTH_CAROLINA.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 30000, rate: 0.0521 },
        { bracketStart: 0, rate: 0.0199 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 30000, rate: 0.0521 },
        { bracketStart: 0, rate: 0.0199 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 30000, rate: 0.0521 },
        { bracketStart: 0, rate: 0.0199 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 30000, rate: 0.0521 },
        { bracketStart: 0, rate: 0.0199 },
      ],
    },
    property_tax_rate: 0.0049,
    sales_tax_rate: 0.0749,
  },
  [JurisdictionEnum.SOUTH_DAKOTA.name]: {
    income_tax_brackets: null,
    property_tax_rate: 0.01,
    sales_tax_rate: 0.0611,
  },
  [JurisdictionEnum.TENNESSEE.name]: {
    income_tax_brackets: null,
    property_tax_rate: 0.0052,
    sales_tax_rate: 0.0961,
  },
  [JurisdictionEnum.TEXAS.name]: {
    income_tax_brackets: null,
    property_tax_rate: 0.014,
    sales_tax_rate: 0.082,
  },
  [JurisdictionEnum.UTAH.name]: {
    income_tax_brackets: createFlatTaxBrackets(0.0445),
    property_tax_rate: 0.0048,
    sales_tax_rate: 0.0742,
  },
  [JurisdictionEnum.VERMONT.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 256300, rate: 0.0875 },
        { bracketStart: 122850, rate: 0.076 },
        { bracketStart: 50750, rate: 0.066 },
        { bracketStart: 0, rate: 0.0335 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 312050, rate: 0.0875 },
        { bracketStart: 204750, rate: 0.076 },
        { bracketStart: 84700, rate: 0.066 },
        { bracketStart: 0, rate: 0.0335 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 156025, rate: 0.0875 },
        { bracketStart: 102375, rate: 0.076 },
        { bracketStart: 42350, rate: 0.066 },
        { bracketStart: 0, rate: 0.0335 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 284150, rate: 0.0875 },
        { bracketStart: 175500, rate: 0.076 },
        { bracketStart: 68000, rate: 0.066 },
        { bracketStart: 0, rate: 0.0335 },
      ],
    },
    property_tax_rate: 0.0151,
    sales_tax_rate: 0.0643,
  },
  [JurisdictionEnum.VIRGINIA.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 17000, rate: 0.0575 },
        { bracketStart: 5000, rate: 0.05 },
        { bracketStart: 3000, rate: 0.03 },
        { bracketStart: 0, rate: 0.02 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 17000, rate: 0.0575 },
        { bracketStart: 5000, rate: 0.05 },
        { bracketStart: 3000, rate: 0.03 },
        { bracketStart: 0, rate: 0.02 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 17000, rate: 0.0575 },
        { bracketStart: 5000, rate: 0.05 },
        { bracketStart: 3000, rate: 0.03 },
        { bracketStart: 0, rate: 0.02 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 17000, rate: 0.0575 },
        { bracketStart: 5000, rate: 0.05 },
        { bracketStart: 3000, rate: 0.03 },
        { bracketStart: 0, rate: 0.02 },
      ],
    },
    property_tax_rate: 0.0078,
    sales_tax_rate: 0.0577,
  },
  [JurisdictionEnum.WASHINGTON.name]: {
    income_tax_brackets: null,
    long_term_capital_gains_brackets: [
      { bracketStart: 1290000, rate: 0.099 },
      { bracketStart: 290000, rate: 0.07 },
      { bracketStart: 0, rate: 0 },
    ],
    // Spouses share one $290,000 deduction even on separate returns.
    separate_long_term_capital_gains_brackets: [
      { bracketStart: 1145000, rate: 0.099 },
      { bracketStart: 145000, rate: 0.07 },
      { bracketStart: 0, rate: 0 },
    ],
    property_tax_rate: 0.0075,
    sales_tax_rate: 0.0957,
  },
  [JurisdictionEnum.WEST_VIRGINIA.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 60000, rate: 0.0458 },
        { bracketStart: 40000, rate: 0.0422 },
        { bracketStart: 25000, rate: 0.0316 },
        { bracketStart: 10000, rate: 0.0281 },
        { bracketStart: 0, rate: 0.0211 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 60000, rate: 0.0458 },
        { bracketStart: 40000, rate: 0.0422 },
        { bracketStart: 25000, rate: 0.0316 },
        { bracketStart: 10000, rate: 0.0281 },
        { bracketStart: 0, rate: 0.0211 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 30000, rate: 0.0458 },
        { bracketStart: 20000, rate: 0.0422 },
        { bracketStart: 12500, rate: 0.0316 },
        { bracketStart: 5000, rate: 0.0281 },
        { bracketStart: 0, rate: 0.0211 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 60000, rate: 0.0458 },
        { bracketStart: 40000, rate: 0.0422 },
        { bracketStart: 25000, rate: 0.0316 },
        { bracketStart: 10000, rate: 0.0281 },
        { bracketStart: 0, rate: 0.0211 },
      ],
    },
    property_tax_rate: 0.0051,
    sales_tax_rate: 0.066,
  },
  [JurisdictionEnum.WISCONSIN.name]: {
    income_tax_brackets: {
      [FilingStatusEnum.SINGLE.name]: [
        { bracketStart: 332720, rate: 0.0765 },
        { bracketStart: 51950, rate: 0.053 },
        { bracketStart: 15110, rate: 0.044 },
        { bracketStart: 0, rate: 0.035 },
      ],
      [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: [
        { bracketStart: 443630, rate: 0.0765 },
        { bracketStart: 69260, rate: 0.053 },
        { bracketStart: 20150, rate: 0.044 },
        { bracketStart: 0, rate: 0.035 },
      ],
      [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: [
        { bracketStart: 221820, rate: 0.0765 },
        { bracketStart: 34630, rate: 0.053 },
        { bracketStart: 10080, rate: 0.044 },
        { bracketStart: 0, rate: 0.035 },
      ],
      [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: [
        { bracketStart: 332720, rate: 0.0765 },
        { bracketStart: 51950, rate: 0.053 },
        { bracketStart: 15110, rate: 0.044 },
        { bracketStart: 0, rate: 0.035 },
      ],
    },
    property_tax_rate: 0.0132,
    sales_tax_rate: 0.0572,
  },
  [JurisdictionEnum.WYOMING.name]: {
    income_tax_brackets: null,
    property_tax_rate: 0.0053,
    sales_tax_rate: 0.0539,
  },
};

/** Standard deductions by tax year, then state and filing status. */
export const STATE_STANDARD_DEDUCTION_AMOUNTS = {
  2026: STATE_STANDARD_DEDUCTION_AMOUNTS_2026,
  2027: {
    ...STATE_STANDARD_DEDUCTION_AMOUNTS_2026,
    ...STANDARD_DEDUCTIONS_2027,
  },
};

/** Brackets and average rates by tax year, then state. */
export const STATE_TAX_DATA = {
  2026: STATE_TAX_DATA_2026,
  2027: Object.fromEntries(
    Object.entries(STATE_TAX_DATA_2026).map(([state, data]) => [
      state,
      state in INCOME_TAX_BRACKETS_2027
        ? { ...data, income_tax_brackets: INCOME_TAX_BRACKETS_2027[state] }
        : data,
    ]),
  ),
};
