import {
  JurisdictionEnum,
  SOCIAL_SECURITY_WAGE_BASE_LIMIT,
} from "../constants";

/**
 * 2026 state payroll taxes withheld from employees' wages, per earner:
 * `{ name, rate, wageBase, max }`. `wageBase` caps the wages taxed and `max`
 * caps the yearly amount; leave them out when there is no cap. Where employers
 * may pay part of the worker's share, the most they can withhold is used.
 */
export const STATE_PAYROLL_TAXES = {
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
      wageBase: SOCIAL_SECURITY_WAGE_BASE_LIMIT,
    },
  ],
  // ctpaidleave.org
  [JurisdictionEnum.CONNECTICUT.name]: [
    {
      name: "Paid leave",
      rate: 0.005,
      wageBase: SOCIAL_SECURITY_WAGE_BASE_LIMIT,
    },
  ],
  // labor.delaware.gov/delaware-paid-leave: half of the 0.8% rate
  [JurisdictionEnum.DELAWARE.name]: [
    {
      name: "Paid leave",
      rate: 0.004,
      wageBase: SOCIAL_SECURITY_WAGE_BASE_LIMIT,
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
      wageBase: SOCIAL_SECURITY_WAGE_BASE_LIMIT,
    },
  ],
  // mass.gov/dfml: employers with 25 or more covered workers
  [JurisdictionEnum.MASSACHUSETTS.name]: [
    {
      name: "Paid leave",
      rate: 0.0046,
      wageBase: SOCIAL_SECURITY_WAGE_BASE_LIMIT,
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
      wageBase: SOCIAL_SECURITY_WAGE_BASE_LIMIT,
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
      wageBase: SOCIAL_SECURITY_WAGE_BASE_LIMIT,
    },
    { name: "WA Cares", rate: 0.0058 },
  ],
};
