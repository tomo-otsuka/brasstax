import {
  JurisdictionEnum,
  SOCIAL_SECURITY_WAGE_BASE_LIMIT,
} from "../constants";

/**
 * State payroll taxes withheld from employees' wages, per earner:
 * `{ name, rate, wageBase, max }`. `wageBase` caps the wages taxed and `max`
 * caps the yearly amount; leave them out when there is no cap. Where employers
 * may pay part of the worker's share, the most they can withhold is used.
 */
const STATE_PAYROLL_TAXES_2026 = {
  // labor.alaska.gov/estax
  [JurisdictionEnum.ALASKA.name]: [
    { name: "Unemployment insurance", rate: 0.005, wageBase: 54200 },
  ],
  // edd.ca.gov: rates and withholding
  [JurisdictionEnum.CALIFORNIA.name]: [
    { name: "State Disability Insurance", rate: 0.013 },
  ],
  // famli.colorado.gov
  [JurisdictionEnum.COLORADO.name]: [
    {
      name: "FAMLI",
      rate: 0.0044,
      wageBase: SOCIAL_SECURITY_WAGE_BASE_LIMIT[2026],
    },
  ],
  // ctpaidleave.org
  [JurisdictionEnum.CONNECTICUT.name]: [
    {
      name: "Paid leave",
      rate: 0.005,
      wageBase: SOCIAL_SECURITY_WAGE_BASE_LIMIT[2026],
    },
  ],
  // labor.delaware.gov/delaware-paid-leave: half of the 0.8% rate
  [JurisdictionEnum.DELAWARE.name]: [
    {
      name: "Paid leave",
      rate: 0.004,
      wageBase: SOCIAL_SECURITY_WAGE_BASE_LIMIT[2026],
    },
  ],
  // labor.hawaii.gov/dcd: half of the premium, up to 0.5% of capped wages
  [JurisdictionEnum.HAWAII.name]: [
    { name: "Temporary Disability Insurance", rate: 0.005, max: 390 },
  ],
  // maine.gov/paidleave: half of the 1% rate
  [JurisdictionEnum.MAINE.name]: [
    {
      name: "Paid leave",
      rate: 0.005,
      wageBase: SOCIAL_SECURITY_WAGE_BASE_LIMIT[2026],
    },
  ],
  // mass.gov/dfml: employers with 25 or more covered workers
  [JurisdictionEnum.MASSACHUSETTS.name]: [
    {
      name: "Paid leave",
      rate: 0.0046,
      wageBase: SOCIAL_SECURITY_WAGE_BASE_LIMIT[2026],
    },
  ],
  // paidleave.mn.gov: half of the 0.88% rate
  [JurisdictionEnum.MINNESOTA.name]: [
    { name: "Paid leave", rate: 0.0044, wageBase: 185000 },
  ],
  // nj.gov/labor/ea/employer-services/rate-info
  [JurisdictionEnum.NEW_JERSEY.name]: [
    {
      name: "Unemployment and workforce funds",
      rate: 0.00425,
      wageBase: 44800,
    },
    { name: "Temporary Disability Insurance", rate: 0.0019, wageBase: 171100 },
    { name: "Family Leave Insurance", rate: 0.0023, wageBase: 171100 },
  ],
  // paidfamilyleave.ny.gov and wcb.ny.gov
  [JurisdictionEnum.NEW_YORK.name]: [
    { name: "Paid Family Leave", rate: 0.00432, max: 411.91 },
    { name: "Disability", rate: 0.005, max: 31.2 },
  ],
  // paidleave.oregon.gov and oregon.gov/dor (voters rejected a higher transit
  // rate in May 2026)
  [JurisdictionEnum.OREGON.name]: [
    {
      name: "Paid leave",
      rate: 0.006,
      wageBase: SOCIAL_SECURITY_WAGE_BASE_LIMIT[2026],
    },
    { name: "Statewide transit tax", rate: 0.001 },
  ],
  // pa.gov/agencies/dli: employee withholding
  [JurisdictionEnum.PENNSYLVANIA.name]: [
    { name: "Unemployment compensation", rate: 0.0007 },
  ],
  // dlt.ri.gov/tdi
  [JurisdictionEnum.RHODE_ISLAND.name]: [
    { name: "Temporary Disability Insurance", rate: 0.011, wageBase: 100000 },
  ],
  // paidleave.wa.gov (71.43% of the 1.13% premium) and wacaresfund.wa.gov
  [JurisdictionEnum.WASHINGTON.name]: [
    {
      name: "Paid leave",
      rate: 0.0113 * 0.7143,
      wageBase: SOCIAL_SECURITY_WAGE_BASE_LIMIT[2026],
    },
    { name: "WA Cares", rate: 0.0058 },
  ],
};

const capped = (name, rate) => ({
  name,
  rate,
  wageBase: SOCIAL_SECURITY_WAGE_BASE_LIMIT[2027],
});

// Same sources as 2026. Every state has published these.
const STATE_PAYROLL_TAXES_2027 = {
  ...STATE_PAYROLL_TAXES_2026,
  [JurisdictionEnum.ALASKA.name]: [
    { name: "Unemployment insurance", rate: 0.005, wageBase: 56900 },
  ],
  [JurisdictionEnum.CALIFORNIA.name]: [
    { name: "State Disability Insurance", rate: 0.014 },
  ],
  // Half of the 0.86% rate
  [JurisdictionEnum.COLORADO.name]: [capped("FAMLI", 0.0043)],
  [JurisdictionEnum.CONNECTICUT.name]: [capped("Paid leave", 0.005)],
  [JurisdictionEnum.DELAWARE.name]: [capped("Paid leave", 0.004)],
  // $7.82 a week
  [JurisdictionEnum.HAWAII.name]: [
    { name: "Temporary Disability Insurance", rate: 0.005, max: 406.64 },
  ],
  [JurisdictionEnum.MAINE.name]: [capped("Paid leave", 0.005)],
  // paidleave.maryland.gov: starts in 2027, half of the 0.9% rate
  [JurisdictionEnum.MARYLAND.name]: [capped("FAMLI", 0.0045)],
  [JurisdictionEnum.MASSACHUSETTS.name]: [capped("Paid leave", 0.0046)],
  [JurisdictionEnum.MINNESOTA.name]: [
    { name: "Paid leave", rate: 0.0044, wageBase: 192000 },
  ],
  [JurisdictionEnum.NEW_JERSEY.name]: [
    {
      name: "Unemployment and workforce funds",
      rate: 0.00425,
      wageBase: 46400,
    },
    { name: "Temporary Disability Insurance", rate: 0.0024, wageBase: 177100 },
    { name: "Family Leave Insurance", rate: 0.0024, wageBase: 177100 },
  ],
  [JurisdictionEnum.NEW_YORK.name]: [
    { name: "Paid Family Leave", rate: 0.00452, max: 451.81 },
    { name: "Disability", rate: 0.005, max: 31.2 },
  ],
  [JurisdictionEnum.OREGON.name]: [
    capped("Paid leave", 0.006),
    { name: "Statewide transit tax", rate: 0.001 },
  ],
  [JurisdictionEnum.RHODE_ISLAND.name]: [
    { name: "Temporary Disability Insurance", rate: 0.012, wageBase: 100000 },
  ],
  // 70.7% of the 1.2% premium
  [JurisdictionEnum.WASHINGTON.name]: [
    capped("Paid leave", 0.012 * 0.707),
    { name: "WA Cares", rate: 0.0058 },
  ],
};

/** By tax year, then state. */
export const STATE_PAYROLL_TAXES = {
  2026: STATE_PAYROLL_TAXES_2026,
  2027: STATE_PAYROLL_TAXES_2027,
};
