import {
  byStatus,
  FilingStatusEnum,
  JurisdictionEnum,
  TAX_YEAR,
} from "../constants";
import { COUNTY_TAXES } from "./countyTaxData";

/**
 * City income taxes, grouped by state, for 2026 and later unless a city has
 * `years`, with what differs in another tax year. Each city sets one of:
 * - `brackets`: graduated tax on state taxable income
 * - `resident` / `nonresident`: how each group is taxed. `nonresident` is left
 *   out when commuters owe nothing.
 *
 * A resident/nonresident rule is `{ rate, base }`, where base is:
 * - "wages": ordinary income only, before deductions
 * - "allIncome": ordinary income plus capital gains, before deductions
 * - "stateTax": a surcharge on the state income tax itself
 */
const nycBrackets = (second, third, fourth) => [
  { bracketStart: fourth, rate: 0.03876 },
  { bracketStart: third, rate: 0.03819 },
  { bracketStart: second, rate: 0.03762 },
  { bracketStart: 0, rate: 0.03078 },
];

const KANSAS_CITY_RULE = { rate: 0.01, base: "wages" };
const ST_LOUIS_RULE = { rate: 0.01, base: "wages" };

export const CITY_TAX_DATA = {
  [JurisdictionEnum.NEW_YORK.name]: [
    {
      // Form IT-2105-I (2026): nystax.gov/pdf/current_forms/it/it2105i.pdf
      id: "new-york-city",
      readable: "New York City",
      label: "New York City Tax",
      brackets: {
        [FilingStatusEnum.SINGLE.name]: nycBrackets(12000, 25000, 50000),
        [FilingStatusEnum.MARRIED_FILING_JOINTLY.name]: nycBrackets(
          21600,
          45000,
          90000,
        ),
        [FilingStatusEnum.MARRIED_FILING_SEPARATELY.name]: nycBrackets(
          12000,
          25000,
          50000,
        ),
        [FilingStatusEnum.HEAD_OF_HOUSEHOLD.name]: nycBrackets(
          14400,
          30000,
          60000,
        ),
      },
    },
    {
      // Residents: Form IT-2105-I (2026). Commuters: Form Y-203 (2025), whose
      // exclusion shrinks as each earner's wages rise and ends above $30,000.
      id: "yonkers",
      readable: "Yonkers",
      label: "Yonkers Tax",
      resident: { rate: 0.1675, base: "stateTax" },
      nonresident: {
        rate: 0.005,
        base: "wages",
        wageExclusions: [
          { upTo: 10000, amount: 3000 },
          { upTo: 20000, amount: 2000 },
          { upTo: 30000, amount: 1000 },
        ],
      },
    },
  ],
  [JurisdictionEnum.PENNSYLVANIA.name]: [
    {
      // phila.gov Wage Tax. Rates changed on July 1, 2026, so these average the
      // two halves of the year (3.74% / 3.735% and 3.43% / 3.425%).
      id: "philadelphia",
      readable: "Philadelphia",
      label: "Philadelphia Tax",
      resident: { rate: 0.037375, base: "wages" },
      nonresident: { rate: 0.034275, base: "wages" },
      // The rates since July 1, 2026. The next cut, due in July 2027, had not
      // been announced in December 2026.
      years: {
        2027: {
          resident: { rate: 0.03735, base: "wages" },
          nonresident: { rate: 0.03425, base: "wages" },
        },
      },
      note: "Its separate tax on dividends and gains held six months or less isn't included.",
    },
  ],
  [JurisdictionEnum.MISSOURI.name]: [
    {
      // kcmo.gov/city-hall/departments/finance/earnings-tax
      id: "kansas-city",
      readable: "Kansas City",
      label: "Kansas City Tax",
      resident: KANSAS_CITY_RULE,
      nonresident: KANSAS_CITY_RULE,
    },
    {
      // stlouis-mo.gov Collector of Revenue, Individual Earnings Tax
      id: "st-louis",
      readable: "St. Louis",
      label: "St. Louis Tax",
      resident: ST_LOUIS_RULE,
      nonresident: ST_LOUIS_RULE,
    },
  ],
  [JurisdictionEnum.MICHIGAN.name]: [
    {
      // michigan.gov City of Detroit Forms 5118 and 5119
      id: "detroit",
      readable: "Detroit",
      label: "Detroit Tax",
      resident: { rate: 0.024, base: "allIncome", exemption: 600 },
      nonresident: { rate: 0.012, base: "wages", exemption: 600 },
    },
  ],
};

/** Breakdown label for a city that isn't listed, taxed at a typed-in rate. */
export const OTHER_CITY_LABEL = "City Tax";

// States with unlisted cities that charge a flat tax on wages. New York and
// Missouri have no others. Maryland and Indiana have county taxes instead, and
// Oregon's local taxes start at an income that a single rate would misstate.
const STATES_WITH_OTHER_CITIES = [
  JurisdictionEnum.ALABAMA.name,
  JurisdictionEnum.DELAWARE.name,
  JurisdictionEnum.KENTUCKY.name,
  JurisdictionEnum.MICHIGAN.name,
  JurisdictionEnum.OHIO.name,
  JurisdictionEnum.PENNSYLVANIA.name,
];

const flatBrackets = (rate) => {
  const brackets = [{ bracketStart: 0, rate }];
  return byStatus(brackets, brackets, brackets, brackets);
};

/** A state's counties in the same form as its cities, with `isCounty`. */
const countyOptions = (stateName, taxYear) =>
  Object.entries(COUNTY_TAXES[taxYear][stateName] || {}).map(
    ([name, county]) => {
      const readable = name.endsWith("City") ? name : `${name} County`;
      return {
        id: `${stateName}-${name.toLowerCase().replace(/[^a-z]+/g, "-")}`,
        readable,
        label: `${readable} Tax`,
        isCounty: true,
        ...(typeof county === "number"
          ? { rate: county, brackets: flatBrackets(county) }
          : county),
      };
    },
  );

/**
 * City or county choices for a state; empty when it has none. Ids are unique
 * across states, so a city left over from another state never matches.
 */
export function getCityOptions(stateName, taxYear = TAX_YEAR) {
  const counties = countyOptions(stateName, taxYear);
  if (counties.length > 0) return counties;
  const cities = (CITY_TAX_DATA[stateName] || []).map((city) => ({
    ...city,
    ...city.years?.[taxYear],
  }));
  if (!STATES_WITH_OTHER_CITIES.includes(stateName)) return cities;
  return [
    ...cities,
    {
      id: `other-${stateName}`,
      readable: "Other: enter a rate",
      label: OTHER_CITY_LABEL,
      isOther: true,
    },
  ];
}

export const CITY_TAX_LABELS = new Set([
  ...Object.values(CITY_TAX_DATA)
    .flat()
    .map(({ label }) => label),
  OTHER_CITY_LABEL,
  ...Object.keys(COUNTY_TAXES[TAX_YEAR])
    .flatMap((stateName) => countyOptions(stateName, TAX_YEAR))
    .map(({ label }) => label),
]);

/**
 * States that collect these local taxes themselves, so that they are part of
 * the state's estimated payments. Other cities collect their own.
 */
export const STATES_COLLECTING_LOCAL_TAX = new Set([
  JurisdictionEnum.INDIANA.name,
  JurisdictionEnum.MARYLAND.name,
  JurisdictionEnum.NEW_YORK.name,
]);
