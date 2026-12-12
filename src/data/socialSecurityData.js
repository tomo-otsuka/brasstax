// Static reference data for the Social Security Claiming Analyzer.
// Sources: SSA Trustees Reports (2026 current).

export const demographicAnalysis = {
  benefitMost: [
    {
      label: "Ida May Fuller & Earliest Cohorts",
      detail: "Paid pennies on the dollar; extreme positive return (900x+ ROI)",
    },
    {
      label: "Low-income workers",
      detail:
        "The first bend point replaces 90% of earnings; highest ROI among modern workers",
    },
    {
      label: "Single-earner married couples",
      detail:
        "Non-working spouse receives 50% spousal bonus with zero additional taxes paid",
    },
    {
      label: "Long-lived demographics",
      detail:
        "Those living into their 90s draw benefits for decades, vastly increasing lifetime payout",
    },
  ],
  benefitLeast: [
    {
      label: "Modern High-income single workers",
      detail:
        "Only receive 15% replacement on highest earnings; often a negative real return on taxes paid",
    },
    {
      label: "Short-lived demographics",
      detail:
        "Dying before or shortly after FRA results in a massive net loss of lifetime taxes paid",
    },
    {
      label: "Low-wage workers with interrupted histories",
      detail:
        "Formula uses 35 highest-earning years — zero-earning years drag down average",
    },
    {
      label: "Dual-earner high-income couples",
      detail:
        "Both pay maximum taxes but neither benefits from the free spousal bonus",
    },
  ],
  ageGroups: [
    { age: "62 (earliest)", status: "~30% reduced benefits vs. FRA" },
    {
      age: "66–67 (Full Retirement Age)",
      status: "100% of Primary Insurance Amount (PIA)",
    },
    {
      age: "70 (maximum delay)",
      status: "~124–132% of PIA (highest possible)",
    },
    {
      age: "50–64 (disability)",
      status: "DI beneficiaries average ~$1,483/month (2024)",
    },
    {
      age: "Under 18 (children)",
      status: "Receive ~50% of parent's benefit; average ~$1,000/month",
    },
  ],
};

export const solvencyNumbers = {
  actuarialDeficitPctPayroll: "4.42% of taxable payroll",
  unfundedObligationTrillions: "~$31 trillion (75-year present value)",
  payrollTaxIncreaseNeeded: "From 12.4% to 16.82% (+4.42 percentage points)",
  benefitReductionNeededPct:
    "~28% immediate across the board (or 22% OASI cut in 2032 / 17% combined in 2034)",
};

export const roiComparison = [
  {
    group: "Ida May Fuller (First Cohort)",
    ratio: 924,
    description:
      "Paid $24.75 total, collected $22,888 (approx $550 paid, $260,000+ collected in 2024 dollars)",
  },
  {
    group: "Average 1940s Retiree",
    ratio: 15,
    description: "Early beneficiaries with very low initial tax rates",
  },
  {
    group: "Modern Low-Income Single-Earner Couple",
    ratio: 2.0,
    description: "Benefits from 90% replacement rate + free 50% spousal bonus",
  },
  {
    group: "Modern Average-Income Single Worker",
    ratio: 1.0,
    description: "Gets back roughly what they paid in (adjusted for inflation)",
  },
  {
    group: "Modern High-Income Single Worker",
    ratio: 0.85,
    description:
      "Only 15% replacement rate on top earnings, often negative real return",
  },
];

export const generationalData = [
  {
    generation: "Greatest Generation (pre-1928)",
    taxExperience:
      "Paid very low payroll taxes (often 2-4% combined for their entire working lives).",
    outcome:
      "Extremely high positive real rate of return. Benefited from massive expansions in 1950s and 1970s while paying minimal taxes.",
  },
  {
    generation: "Silent Generation (1928–1945)",
    taxExperience:
      "Paid low payroll taxes early on, gradually increasing to ~10% by the end of their careers.",
    outcome:
      "Very high positive real rate of return. Locked in full benefits before modern solvency issues and paid low average lifetime taxes.",
  },
  {
    generation: "Baby Boomers (1946–1964)",
    taxExperience:
      "First generation to pay the modern 12.4% rate for bulk of high-earning years.",
    outcome:
      "Generally positive return. The vast majority will lock in full benefits before the 2032–2034 trust fund depletion.",
  },
  {
    generation: "Generation X (1965–1980)",
    taxExperience:
      "Paid 12.4% for entire careers. Faced gradual increase of FRA from 65 to 67.",
    outcome:
      "Tail-end will reach FRA right as Trust Fund depletes (2032–2034). At high risk of facing ~17–22% automatic benefit cuts.",
  },
  {
    generation: "Millennials & Gen Z (1981+)",
    taxExperience:
      "Entering workforce under a mature, expensive system. Likely to be burdened with fixing the shortfall (higher taxes, higher wage cap).",
    outcome:
      "Without reform, projected to receive ~83% of promised benefits despite paying full taxes. Highest risk of FRA being raised to 68-70.",
  },
];

export const historicalProjections = [
  { year: "1983", depletion: "2014" },
  { year: "1993", depletion: "2036" },
  { year: "1994", depletion: "2029" },
  { year: "1995", depletion: "2030" },
  { year: "1996", depletion: "2029" },
  { year: "1997", depletion: "2029" },
  { year: "2000", depletion: "2037" },
  { year: "2001", depletion: "2038" },
  { year: "2003", depletion: "2042" },
  { year: "2009", depletion: "2037" },
  { year: "2011", depletion: "2036" },
  { year: "2024", depletion: "2035 (combined), 2033 (OASI)" },
  { year: "2025", depletion: "2034 (combined), 2033 (OASI)" },
  { year: "2026 (current)", depletion: "2034 (combined), 2032 (OASI)" },
];
