import { byStatus, JurisdictionEnum } from "../constants";
import { FEDERAL_STANDARD_DEDUCTIONS } from "./federalTaxData.js";

/**
 * What changed in state income taxes from 2026 to 2027, checked in December
 * 2026. Anything not listed is the same as in `stateTaxData.js`, either because
 * the state's law keeps it or because the state is in
 * `STATES_AWAITING_FIGURES`. Rules other than brackets and standard deductions
 * are in `stateTaxRules.js`.
 */

const sameForAll = (value) => byStatus(value, value, value, value);

/**
 * Brackets from `rates`, lowest first, and the income where each rate after the
 * first one starts.
 */
const brackets = (rates, starts) =>
  rates
    .map((rate, i) => ({ bracketStart: i === 0 ? 0 : starts[i - 1], rate }))
    .reverse();

const bracketsByStatus = (rates, ...startsByStatus) =>
  byStatus(...startsByStatus.map((starts) => brackets(rates, starts)));

const flat = (rate) => sameForAll(brackets([rate], []));

/**
 * States that had not published all of their yearly amounts for a tax year when
 * these tables were last checked (December 28, 2026). They use the latest ones
 * from the year before, which are usually a little lower after inflation.
 * - Brackets: Arkansas, California, Idaho, North Dakota, South Carolina, Vermont
 *   and Wisconsin
 * - Standard deduction: the same states other than Idaho and North Dakota, plus
 *   D.C., Louisiana and Maryland
 * - Georgia: a cut to 4.865% and a larger deduction depend on revenue tests
 *   whose result was not announced
 * - Utah: income where the taxpayer credit starts to shrink
 * - Washington: untaxed amount of long-term gains
 */
export const STATES_AWAITING_FIGURES = {
  2026: new Set(),
  2027: new Set(
    [
      JurisdictionEnum.ARKANSAS,
      JurisdictionEnum.CALIFORNIA,
      JurisdictionEnum.DISTRICT_OF_COLUMBIA,
      JurisdictionEnum.GEORGIA,
      JurisdictionEnum.IDAHO,
      JurisdictionEnum.LOUISIANA,
      JurisdictionEnum.MARYLAND,
      JurisdictionEnum.NORTH_DAKOTA,
      JurisdictionEnum.SOUTH_CAROLINA,
      JurisdictionEnum.UTAH,
      JurisdictionEnum.VERMONT,
      JurisdictionEnum.WASHINGTON,
      JurisdictionEnum.WISCONSIN,
    ].map(({ name }) => name),
  ),
};

// States whose standard deduction is the federal one.
const FEDERAL_DEDUCTION_STATES = [
  JurisdictionEnum.ARIZONA,
  JurisdictionEnum.COLORADO,
  JurisdictionEnum.IDAHO,
  JurisdictionEnum.IOWA,
  JurisdictionEnum.MAINE,
  JurisdictionEnum.MISSOURI,
  JurisdictionEnum.MONTANA,
  JurisdictionEnum.NEW_MEXICO,
  JurisdictionEnum.NORTH_DAKOTA,
  JurisdictionEnum.UTAH,
];

export const STANDARD_DEDUCTIONS_2027 = {
  ...Object.fromEntries(
    FEDERAL_DEDUCTION_STATES.map(({ name }) => [
      name,
      FEDERAL_STANDARD_DEDUCTIONS[2027],
    ]),
  ),
  // revenue.ky.gov: 2027 standard deduction
  [JurisdictionEnum.KENTUCKY.name]: sameForAll(3470),
  // revenue.state.mn.us: inflation-adjusted amounts for tax year 2027
  [JurisdictionEnum.MINNESOTA.name]: byStatus(15800, 31600, 15800, 23750),
  // revenue.nebraska.gov: 2027 Form 1040N-ES
  [JurisdictionEnum.NEBRASKA.name]: byStatus(9100, 18200, 9100, 13400),
  // oregon.gov/dor: 2027 withholding formulas. They leave out heads of household,
  // whose 2026 amount is raised by the same 3.1%.
  [JurisdictionEnum.OREGON.name]: byStatus(3000, 6000, 3000, 4840),
  // tax.ri.gov: ADV 2026-24
  [JurisdictionEnum.RHODE_ISLAND.name]: byStatus(11550, 23150, 11575, 17350),
  // tax.virginia.gov: 2026 Legislative Summary
  [JurisdictionEnum.VIRGINIA.name]: byStatus(9200, 18400, 9200, 9200),
};

const HAWAII_RATES = [
  0.014, 0.025, 0.05, 0.064, 0.068, 0.072, 0.076, 0.0825, 0.09, 0.1, 0.11, 0.13,
];
const NEW_YORK_RATES = [
  0.038, 0.043, 0.0505, 0.053, 0.058, 0.0685, 0.0965, 0.103, 0.109,
];
const NEW_YORK_SINGLE = [
  8500, 11700, 13900, 80650, 215400, 1077550, 5000000, 25000000,
];

export const INCOME_TAX_BRACKETS_2027 = {
  // Amendment 87 (leg.colorado.gov: 2026 Blue Book), the same for every filing
  // status. A lawsuit challenges it.
  [JurisdictionEnum.COLORADO.name]: sameForAll(
    brackets(
      [0.037, 0.042, 0.044, 0.074, 0.079, 0.084],
      [25000, 100000, 500000, 750000, 1000000],
    ),
  ),
  // data.capitol.hawaii.gov: Act 24 of 2026 (S.B. 3125)
  [JurisdictionEnum.HAWAII.name]: bracketsByStatus(
    HAWAII_RATES,
    [
      14400, 19200, 24000, 36000, 48000, 125000, 175000, 225000, 275000, 325000,
      500000,
    ],
    [
      28800, 38400, 48000, 72000, 96000, 250000, 350000, 450000, 550000, 650000,
      1000000,
    ],
    [
      14400, 19200, 24000, 36000, 48000, 125000, 175000, 225000, 275000, 325000,
      500000,
    ],
    [
      21600, 28800, 36000, 54000, 72000, 187500, 262500, 337500, 412500, 487500,
      750000,
    ],
  ),
  // in.gov/dor: Departmental Notice #1
  [JurisdictionEnum.INDIANA.name]: flat(0.029),
  // maine.gov/revenue: 2027 rate schedules, with the 2% surcharge
  [JurisdictionEnum.MAINE.name]: bracketsByStatus(
    [0.058, 0.0675, 0.0715, 0.0915],
    [28250, 66850, 1030400],
    [56500, 133750, 1545600],
    [28250, 66850, 772800],
    [42350, 100300, 1545600],
  ),
  // mass.gov/dor: draft 2027 Circular M
  [JurisdictionEnum.MASSACHUSETTS.name]: sameForAll(
    brackets([0.05, 0.09], [1143700]),
  ),
  // revenue.state.mn.us: income tax rates and brackets
  [JurisdictionEnum.MINNESOTA.name]: bracketsByStatus(
    [0.0535, 0.068, 0.0785, 0.0985],
    [34390, 112980, 209740],
    [50280, 199750, 348890],
    [25140, 99875, 174445],
    [42340, 170140, 278810],
  ),
  // H.B. 1 of 2025
  [JurisdictionEnum.MISSISSIPPI.name]: sameForAll(
    brackets([0, 0.0375], [10000]),
  ),
  // dor.mo.gov: 2027 withholding formula
  [JurisdictionEnum.MISSOURI.name]: sameForAll(
    brackets(
      [0, 0.02, 0.025, 0.03, 0.035, 0.04, 0.045, 0.047],
      [1392, 2784, 4176, 5568, 6960, 8352, 9744],
    ),
  ),
  // revenue.mt.gov: HB 337
  [JurisdictionEnum.MONTANA.name]: bracketsByStatus(
    [0.047, 0.054],
    [65000],
    [130000],
    [65000],
    [97500],
  ),
  // revenue.nebraska.gov: 2027 Form 1040N-ES
  [JurisdictionEnum.NEBRASKA.name]: bracketsByStatus(
    [0.0246, 0.0351, 0.0399],
    [4270, 25570],
    [8520, 51150],
    [4270, 25570],
    [7960, 40910],
  ),
  // tax.ny.gov: rate reductions in Chapter 59 of the Laws of 2025
  [JurisdictionEnum.NEW_YORK.name]: bracketsByStatus(
    NEW_YORK_RATES,
    NEW_YORK_SINGLE,
    [17150, 23600, 27900, 161550, 323200, 2155350, 5000000, 25000000],
    NEW_YORK_SINGLE,
    [12800, 17650, 20900, 107650, 269300, 1616450, 5000000, 25000000],
  ),
  // S.L. 2026-41
  [JurisdictionEnum.NORTH_CAROLINA.name]: flat(0.0349),
  // oregon.gov/dor: 2027 withholding formulas
  [JurisdictionEnum.OREGON.name]: bracketsByStatus(
    [0.0475, 0.0675, 0.0875, 0.099],
    [4700, 11750, 125000],
    [9400, 23500, 250000],
    [4700, 11750, 125000],
    [9400, 23500, 250000],
  ),
  // tax.ri.gov: ADV 2026-24, with the 1% surtax over $1 million
  [JurisdictionEnum.RHODE_ISLAND.name]: sameForAll(
    brackets([0.0375, 0.0475, 0.0599, 0.0699], [84700, 192550, 1000000]),
  ),
};
