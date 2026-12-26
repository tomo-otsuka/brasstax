import { byStatus, JurisdictionEnum } from "../constants";

/**
 * Typical county income tax rates in 2026 and 2027, on state taxable income, in
 * the states where every county charges one, for comparing states:
 * - Maryland: the 2026 rate in 12 of its 24 counties, counting Baltimore City
 *   (dls.maryland.gov: 2026 county local tax rates)
 * - Indiana: Marion County, home to Indianapolis and the state's largest
 *   (in.gov/dor: Departmental Notice #1)
 */
export const COUNTY_INCOME_TAX_RATES = {
  [JurisdictionEnum.INDIANA.name]: 0.0202,
  [JurisdictionEnum.MARYLAND.name]: 0.032,
};

/**
 * County income taxes on state taxable income, for people who pick a county.
 * Each county is a rate, or graduated:
 * - `brackets`: each rate applies to the income above its start
 * - `wholeIncomeRates`: the rate for the highest start below the income applies
 *   to all of it
 */
const graduated = (rates, starts) =>
  rates
    .map((rate, i) => ({ bracketStart: i === 0 ? 0 : starts[i - 1], rate }))
    .reverse();

const graduatedByStatus = (rates, single, joint) =>
  byStatus(
    graduated(rates, single),
    graduated(rates, joint),
    graduated(rates, single),
    graduated(rates, joint),
  );

// marylandcomptroller.gov: 2026 estimated tax worksheet (PVW)
const MARYLAND_COUNTIES_2026 = {
  Allegany: 0.032,
  "Anne Arundel": {
    brackets: graduatedByStatus(
      [0.027, 0.0294, 0.032],
      [50000, 400000],
      [75000, 480000],
    ),
  },
  "Baltimore City": 0.032,
  Baltimore: 0.032,
  Calvert: 0.032,
  Caroline: 0.032,
  Carroll: 0.0303,
  Cecil: 0.0274,
  Charles: 0.0303,
  Dorchester: 0.033,
  Frederick: {
    wholeIncomeRates: graduatedByStatus(
      [0.0225, 0.0275, 0.0296, 0.032],
      [25000, 50000, 150000],
      [25000, 100000, 250000],
    ),
  },
  Garrett: 0.0265,
  Harford: 0.0306,
  Howard: 0.032,
  Kent: 0.033,
  Montgomery: 0.032,
  "Prince George's": 0.032,
  "Queen Anne's": 0.032,
  "St. Mary's": 0.032,
  Somerset: 0.032,
  Talbot: 0.024,
  Washington: 0.0295,
  Wicomico: 0.032,
  Worcester: 0.0225,
};

const MARYLAND_COUNTIES_2027 = {
  ...MARYLAND_COUNTIES_2026,
  // dls.maryland.gov: county tax rates
  Cecil: 0.0272,
  // Montgomery County Council Resolution 20-1121, the same for every filing
  // status
  Montgomery: {
    brackets: graduatedByStatus(
      [0.027, 0.03, 0.033],
      [50000, 150000],
      [50000, 150000],
    ),
  },
};

// in.gov/dor: Departmental Notice #1, rates on January 1
const INDIANA_COUNTIES_2026 = {
  Adams: 0.016,
  Allen: 0.0159,
  Bartholomew: 0.0175,
  Benton: 0.0179,
  Blackford: 0.025,
  Boone: 0.017,
  Brown: 0.025234,
  Carroll: 0.024733,
  Cass: 0.0295,
  Clark: 0.02,
  Clay: 0.0235,
  Clinton: 0.0265,
  Crawford: 0.0165,
  Daviess: 0.015,
  Dearborn: 0.014,
  Decatur: 0.0245,
  DeKalb: 0.0213,
  Delaware: 0.015,
  Dubois: 0.012,
  Elkhart: 0.02,
  Fayette: 0.0282,
  Floyd: 0.0189,
  Fountain: 0.021,
  Franklin: 0.017,
  Fulton: 0.0288,
  Gibson: 0.013,
  Grant: 0.0275,
  Greene: 0.0235,
  Hamilton: 0.011,
  Hancock: 0.0194,
  Harrison: 0.01,
  Hendricks: 0.017,
  Henry: 0.0202,
  Howard: 0.0235,
  Huntington: 0.0195,
  Jackson: 0.021,
  Jasper: 0.02864,
  Jay: 0.025,
  Jefferson: 0.0103,
  Jennings: 0.025,
  Johnson: 0.014,
  Knox: 0.017,
  Kosciusko: 0.01,
  LaGrange: 0.0165,
  Lake: 0.015,
  LaPorte: 0.0145,
  Lawrence: 0.0175,
  Madison: 0.0225,
  Marion: 0.0202,
  Marshall: 0.0125,
  Martin: 0.025,
  Miami: 0.0254,
  Monroe: 0.0214,
  Montgomery: 0.0265,
  Morgan: 0.0272,
  Newton: 0.01,
  Noble: 0.0175,
  Ohio: 0.02,
  Orange: 0.0175,
  Owen: 0.025,
  Parke: 0.0265,
  Perry: 0.014,
  Pike: 0.012,
  Porter: 0.005,
  Posey: 0.0145,
  Pulaski: 0.0285,
  Putnam: 0.023,
  Randolph: 0.03,
  Ripley: 0.0238,
  Rush: 0.0215,
  "St. Joseph": 0.0175,
  Scott: 0.0216,
  Shelby: 0.017,
  Spencer: 0.008,
  Starke: 0.0171,
  Steuben: 0.0199,
  Sullivan: 0.017,
  Switzerland: 0.0145,
  Tippecanoe: 0.0128,
  Tipton: 0.026,
  Union: 0.0275,
  Vanderburgh: 0.0125,
  Vermillion: 0.015,
  Vigo: 0.02,
  Wabash: 0.029,
  Warren: 0.0212,
  Warrick: 0.01,
  Washington: 0.02,
  Wayne: 0.0125,
  Wells: 0.021,
  White: 0.0232,
  Whitley: 0.016829,
};

const INDIANA_COUNTIES_2027 = {
  ...INDIANA_COUNTIES_2026,
  Boone: 0.0171,
  LaPorte: 0.0165,
  Miami: 0.024,
  Monroe: 0.02205,
  Tippecanoe: 0.0138,
};

/** By tax year, then state. */
export const COUNTY_TAXES = {
  2026: {
    [JurisdictionEnum.INDIANA.name]: INDIANA_COUNTIES_2026,
    [JurisdictionEnum.MARYLAND.name]: MARYLAND_COUNTIES_2026,
  },
  2027: {
    [JurisdictionEnum.INDIANA.name]: INDIANA_COUNTIES_2027,
    [JurisdictionEnum.MARYLAND.name]: MARYLAND_COUNTIES_2027,
  },
};
