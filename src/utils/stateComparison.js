import { STATE_TAX_DATA } from "../data/stateTaxData.js";
import { STATES_AWAITING_FIGURES } from "../data/stateTaxData2027.js";
import { COUNTY_INCOME_TAX_RATES } from "../data/countyTaxData.js";
import { JurisdictionNameToEnum, TAX_YEAR } from "../constants";
import {
  adjustIncomes,
  calculateStatePayrollTax,
  calculateTax,
} from "../taxFunctions";

/** County income tax at a typical rate, in states where every county has one. */
function calculateCountyIncomeTax(jurisdiction, filingStatus, income, taxYear) {
  const rate = COUNTY_INCOME_TAX_RATES[jurisdiction];
  if (!rate) return 0;
  const [taxableIncome] = adjustIncomes({
    taxYear,
    jurisdiction,
    filingStatus,
    ordinaryIncome: income,
  });
  return taxableIncome * rate;
}

/**
 * Estimated annual income, payroll, property and sales tax in every state.
 * `income` is treated as one earner's wages. `incomeTax` includes county income
 * tax where `hasCountyTax` is true. `awaitsFigures` marks states that use some
 * amounts from the year before.
 *
 * @returns {Array<{stateName: string, hasCountyTax: boolean,
 *   awaitsFigures: boolean,
 *   incomeTax: number, payrollTax: number, propertyTax: number,
 *   salesTax: number, totalTax: number}>} in STATE_TAX_DATA order
 */
export function compareStateTaxes({
  taxYear = TAX_YEAR,
  income,
  homeValue,
  spending,
  filingStatus,
}) {
  return Object.entries(STATE_TAX_DATA[taxYear]).map(
    ([jurisdiction, taxData]) => {
      const stateIncomeTax = calculateTax({
        taxYear,
        jurisdiction,
        filingStatus,
        ordinaryIncome: income,
      })["Total Tax"];
      const incomeTax =
        stateIncomeTax +
        calculateCountyIncomeTax(jurisdiction, filingStatus, income, taxYear);
      const payrollTax = calculateStatePayrollTax(
        jurisdiction,
        [Math.max(0, income)],
        taxYear,
      );
      const propertyTax = Math.max(0, homeValue) * taxData.property_tax_rate;
      const salesTax = Math.max(0, spending) * taxData.sales_tax_rate;
      return {
        stateName: JurisdictionNameToEnum[jurisdiction].readable,
        hasCountyTax: jurisdiction in COUNTY_INCOME_TAX_RATES,
        awaitsFigures: STATES_AWAITING_FIGURES[taxYear].has(jurisdiction),
        incomeTax,
        payrollTax,
        propertyTax,
        salesTax,
        totalTax: incomeTax + payrollTax + propertyTax + salesTax,
      };
    },
  );
}

/** Return a sorted copy of compareStateTaxes rows. */
export function sortStateRows(rows, orderBy, order) {
  const direction = order === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    if (orderBy === "stateName") {
      return direction * a.stateName.localeCompare(b.stateName);
    }
    return direction * (a[orderBy] - b[orderBy]);
  });
}
