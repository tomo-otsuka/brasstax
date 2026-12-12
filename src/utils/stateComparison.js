import { STATE_TAX_DATA } from "../data/stateTaxData.js";
import { JurisdictionNameToEnum } from "../constants";
import { calculateTax } from "../taxFunctions";

/**
 * Estimated annual income, property and sales tax in every state.
 *
 * @returns {Array<{stateName: string, incomeTax: number, propertyTax: number,
 *   salesTax: number, totalTax: number}>} in STATE_TAX_DATA order
 */
export function compareStateTaxes({
  income,
  homeValue,
  spending,
  filingStatus,
}) {
  return Object.entries(STATE_TAX_DATA).map(([stateName, taxData]) => {
    const incomeTax = calculateTax({
      jurisdiction: stateName,
      filingStatus,
      ordinaryIncome: income,
    })["Total Tax"];
    const propertyTax = Math.max(0, homeValue) * taxData.property_tax_rate;
    const salesTax = Math.max(0, spending) * taxData.sales_tax_rate;
    return {
      stateName: JurisdictionNameToEnum[stateName].readable,
      incomeTax,
      propertyTax,
      salesTax,
      totalTax: incomeTax + propertyTax + salesTax,
    };
  });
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
