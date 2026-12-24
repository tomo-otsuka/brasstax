import { FilingStatusEnum, JurisdictionEnum } from "../constants";

export const TAX_CHART_PRESETS = [
  {
    name: "Single, $80k wages, New York",
    params: {
      filingStatus: FilingStatusEnum.SINGLE.name,
      ordinaryIncome: 80000,
      shortTermCapitalGains: 2000,
      longTermCapitalGains: 5000,
      selectedState: JurisdictionEnum.NEW_YORK.name,
    },
  },
  {
    name: "Married, two earners, California",
    params: {
      filingStatus: FilingStatusEnum.MARRIED_FILING_JOINTLY.name,
      ordinaryIncome: 150000,
      spouseWages: 100000,
      shortTermCapitalGains: 10000,
      longTermCapitalGains: 50000,
      selectedState: JurisdictionEnum.CALIFORNIA.name,
    },
  },
  {
    name: "Single, mostly capital gains, Florida",
    params: {
      filingStatus: FilingStatusEnum.SINGLE.name,
      ordinaryIncome: 60000,
      shortTermCapitalGains: 5000,
      longTermCapitalGains: 150000,
      selectedState: JurisdictionEnum.FLORIDA.name,
    },
  },
  {
    name: "Head of household, Texas",
    params: {
      filingStatus: FilingStatusEnum.HEAD_OF_HOUSEHOLD.name,
      ordinaryIncome: 75000,
      shortTermCapitalGains: 0,
      longTermCapitalGains: 5000,
      selectedState: JurisdictionEnum.TEXAS.name,
    },
  },
];
