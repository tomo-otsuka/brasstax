// Static reference data for the Social Security Claiming Analyzer.
// Sources: SSA Trustees Reports (2026 current).

export const demographicAnalysis = {
  benefitMost: [
    {
      label: "Ida May Fuller and the first retirees",
      detail:
        "Paid very little in before they retired. Fuller got back more than 900 times what she paid.",
    },
    {
      label: "Low earners",
      detail:
        "The benefit formula replaces 90% of the first slice of earnings, so low earners get the best return of today's workers.",
    },
    {
      label: "Married couples with one earner",
      detail:
        "A spouse who didn't work can get up to 50% of the earner's benefit without paying any extra tax.",
    },
    {
      label: "People who live a long time",
      detail: "Living into your 90s means decades of checks.",
    },
  ],
  benefitLeast: [
    {
      label: "High-earning single workers",
      detail:
        "The formula replaces only 15% of their top earnings, so they often get back less than they paid, after inflation.",
    },
    {
      label: "People who die early",
      detail:
        "Dying before or soon after full retirement age means getting back little of what they paid.",
    },
    {
      label: "Low earners with gaps in their work history",
      detail:
        "The formula averages the 35 highest-earning years, so years without earnings pull the benefit down.",
    },
    {
      label: "Couples with two high earners",
      detail:
        "Both pay the maximum tax, and neither gets a spousal benefit on top.",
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
  unfundedObligationTrillions:
    "About $31 trillion over 75 years, in present value",
  payrollTaxIncreaseNeeded: "From 12.4% to 16.82% (+4.42 percentage points)",
  benefitReductionNeededPct:
    "About 28% for everyone right away. With no fix, the cut would be 22% for retirees in 2032, or 17% in 2034 if the funds are combined.",
};

export const roiComparison = [
  {
    group: "Ida May Fuller (first monthly check)",
    ratio: 924,
    description:
      "Paid $24.75 and collected $22,888 (about $550 and more than $260,000 in 2024 dollars)",
  },
  {
    group: "Average 1940s retiree",
    ratio: 15,
    description: "Paid very low tax rates for a short time",
  },
  {
    group: "Low-earning couple today, one earner",
    ratio: 2.0,
    description: "Gets the 90% replacement rate plus a 50% spousal benefit",
  },
  {
    group: "Average single worker today",
    ratio: 1.0,
    description: "Gets back about what they paid in, after inflation",
  },
  {
    group: "High-earning single worker today",
    ratio: 0.85,
    description:
      "Only 15% of top earnings replaced, so often gets back less than they paid",
  },
];

export const generationalData = [
  {
    generation: "Greatest Generation (pre-1928)",
    taxExperience:
      "Very low payroll taxes, often 2–4% (worker and employer combined) for their whole careers.",
    outcome:
      "By far the best return. Benefits were expanded in the 1950s and 1970s after they had paid little in.",
  },
  {
    generation: "Silent Generation (1928–1945)",
    taxExperience:
      "Low payroll taxes early on, rising to about 10% by the end of their careers.",
    outcome:
      "A very good return. They paid low taxes on average and have drawn full benefits for most of their retirement.",
  },
  {
    generation: "Baby Boomers (1946–1964)",
    taxExperience:
      "The first to pay today's 12.4% rate for most of their high-earning years.",
    outcome:
      "Usually a good return. Most will be collecting full benefits before the trust funds are projected to run out in 2032–2034, but later checks could be cut.",
  },
  {
    generation: "Generation X (1965–1980)",
    taxExperience:
      "12.4% for nearly their whole careers, with full retirement age raised to 67.",
    outcome:
      "The oldest reach full retirement age in 2032, just as the trust funds are projected to run out. They risk automatic cuts of about 17–22%.",
  },
  {
    generation: "Millennials & Gen Z (1981+)",
    taxExperience:
      "12.4% for their whole careers, and likely to help cover the shortfall through a higher tax rate or wage cap.",
    outcome:
      "Without a fix, about 83% of promised benefits despite paying full taxes. The most likely to see full retirement age raised to 68–70.",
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
