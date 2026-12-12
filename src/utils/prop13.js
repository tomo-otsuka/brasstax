export const CA_PROPERTY_TAX_RATE = 0.01;
export const ANNUAL_ASSESSMENT_CAP = 0.02;
export const LOOP_HOLE_REVENUE_IMPACT = 269000000;

// The California Board of Equalization reported the state's total net assessed property value
// at ~$9.15 trillion for 2025-26. However, market estimates (e.g., Zillow) place the total
// true market value of all California real estate (residential + commercial) significantly higher,
// historically estimated to be ~1.8x the assessed value (around $16+ trillion).
export const MARKET_TO_ASSESSED_RATIO = 1.8;
export const REVENUE_NEUTRAL_RATE =
  CA_PROPERTY_TAX_RATE / MARKET_TO_ASSESSED_RATIO;

/**
 * Prop 13 tax outcomes for a property bought at purchasePrice in purchaseYear
 * and worth currentValue today. Market value is assumed to grow at the
 * constant rate implied by purchasePrice -> currentValue.
 */
export function calculateProp13Results({
  purchasePrice,
  purchaseYear,
  currentValue,
  loopholeClosed,
  currentYear = new Date().getFullYear(),
}) {
  const yearsSincePurchase = Math.max(0, currentYear - purchaseYear);
  const impliedGrowthRate =
    yearsSincePurchase > 0 && purchasePrice > 0
      ? Math.pow(currentValue / purchasePrice, 1 / yearsSincePurchase) - 1
      : 0;

  // Walk each year since purchase: assessed value grows at the 2% cap (but
  // never above market value, per Prop 8) while market value grows at the
  // implied rate. Cumulative series hold totals paid *before* each year.
  const labels = [];
  const actualCumulative = [];
  const fairTaxCumulative = [];
  const assessedValues = [];
  const marketValues = [];
  let uncappedAssessed = purchasePrice;
  let marketValue = purchasePrice;
  let totalPaid = 0;
  let totalFairTaxPaid = 0;

  for (let i = 0; i <= yearsSincePurchase; i++) {
    const cappedAssessed =
      marketValue > 0
        ? Math.min(uncappedAssessed, marketValue)
        : uncappedAssessed;
    labels.push(purchaseYear + i);
    actualCumulative.push(totalPaid);
    fairTaxCumulative.push(totalFairTaxPaid);
    assessedValues.push(cappedAssessed);
    marketValues.push(marketValue);
    if (i === yearsSincePurchase) break;
    totalPaid += cappedAssessed * CA_PROPERTY_TAX_RATE;
    totalFairTaxPaid += marketValue * REVENUE_NEUTRAL_RATE;
    uncappedAssessed = uncappedAssessed * (1 + ANNUAL_ASSESSMENT_CAP);
    marketValue = marketValue * (1 + impliedGrowthRate);
  }

  // Today's assessed value is capped at the user's stated current value.
  const assessedValue =
    currentValue > 0
      ? Math.min(uncappedAssessed, currentValue)
      : uncappedAssessed;
  const annualTax = assessedValue * CA_PROPERTY_TAX_RATE;
  const annualFairTax = currentValue * REVENUE_NEUTRAL_RATE;

  const loopholeAnnualTax = loopholeClosed
    ? {
        annualTax: currentValue * CA_PROPERTY_TAX_RATE,
        assessedValue: currentValue,
        totalPaid: null,
      }
    : { annualTax, assessedValue, totalPaid };

  return {
    yearsSincePurchase,
    assessedValue,
    annualTax,
    annualFairTax,
    annualSubsidy: annualFairTax - annualTax,
    totalPaid,
    totalFairTaxPaid,
    cumulativeSubsidy: totalFairTaxPaid - totalPaid,
    loopholeAnnualTax,
    timeSeriesData: {
      labels,
      actualCumulative,
      fairTaxCumulative,
      assessedValues,
      marketValues,
    },
  };
}
