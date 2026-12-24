// Static reference data for the Social Security page.
// Sources:
// - Trust funds: SSA 2026 Trustees Report, ssa.gov/oact/tr/2026
// - Returns: SSA Actuarial Note 2025.7, ssa.gov/oact/NOTES/ran7/an2025-7.pdf
// - Tax rates: ssa.gov/oact/progdata/oasdiRates.html
// - Past run-out dates: CRS RL33028 table A-1 (1985-2020), then each year's
//   Trustees Report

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
        "The formula replaces only 15% of their top earnings, so they often get back less than they paid, counting interest.",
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
};

export const solvencyNumbers = {
  actuarialDeficitPctPayroll: "4.42% of taxable payroll",
  unfundedObligationTrillions:
    "About $29.3 trillion over 75 years, in present value",
  payrollTaxIncreaseNeeded: "From 12.4% to 16.65% (+4.25 percentage points)",
  benefitReductionNeededPct:
    "About 25% for everyone right away. With no fix, the cut would be 22% for retirees in 2032, or 17% in 2034 if the funds are combined.",
};

// `ratio` uses scheduled benefits. `payableRatio` assumes benefits are cut to
// what taxes can cover once the trust funds run out. Single workers are men;
// SSA's ratios for women are higher because they live longer.
export const roiComparison = [
  {
    group: "Ida May Fuller (first monthly check)",
    ratio: 924,
    description: "Paid $24.75 and collected $22,888, not counting interest",
  },
  {
    group: "Low-earning couple, one earner",
    ratio: 3.08,
    payableRatio: 2.69,
    description: "Gets the 90% replacement rate plus a 50% spousal benefit",
  },
  {
    group: "Average single worker",
    ratio: 1.12,
    payableRatio: 0.98,
    description: "Gets back about what they paid in, counting interest",
  },
  {
    group: "High-earning single worker",
    ratio: 0.94,
    payableRatio: 0.81,
    description: "Gets back a little less than they paid, counting interest",
  },
  {
    group: "Maximum-earning single worker",
    ratio: 0.71,
    payableRatio: 0.6,
    description: "Only 15% of top earnings replaced",
  },
];

// Benefits per $1 of tax for an average-earning single man, by birth year.
export const generationalReturns = [
  { label: "Greatest Gen (1920)", scheduled: 1.35, payable: 1.35 },
  { label: "Silent Gen (1937)", scheduled: 0.78, payable: 0.78 },
  { label: "Boomer (1955)", scheduled: 0.95, payable: 0.9 },
  { label: "Gen X (1973)", scheduled: 1.22, payable: 0.98 },
  { label: "Millennial (1985)", scheduled: 1.17, payable: 0.89 },
  { label: "Gen Z (2004)", scheduled: 1.05, payable: 0.75 },
];

export const generationalData = [
  {
    generation: "Greatest Generation (pre-1928)",
    taxExperience:
      "Just 2% of pay at the start (worker and employer combined), rising past 10% by 1980.",
    outcome:
      "The best return. The oldest paid in for only a few years, and benefits were expanded in the 1950s and 1970s.",
  },
  {
    generation: "Silent Generation (1928–1945)",
    taxExperience:
      "About 2–7% early on, rising to 12.4% from 1990, near the end of their careers.",
    outcome:
      "Full benefits for most of their retirement, but a low return for average earners once interest is counted.",
  },
  {
    generation: "Baby Boomers (1946–1964)",
    taxExperience:
      "Rates rose from about 8% to 12.4% by mid-career for the oldest and have stayed there since 1990.",
    outcome:
      "About what they paid in, counting interest. Most will have collected full benefits for years before the funds are projected to run out in 2032–2034, but later checks could be cut.",
  },
  {
    generation: "Generation X (1965–1980)",
    taxExperience:
      "12.4% for nearly their whole careers, with a full retirement age of 67.",
    outcome:
      "The oldest reach full retirement age in 2032, just as the trust funds are projected to run out. They risk automatic cuts of about 17–22%.",
  },
  {
    generation: "Millennials & Gen Z (1981+)",
    taxExperience:
      "12.4% for their whole careers, and possibly more if Congress raises the rate or the wage cap to cover the shortfall.",
    outcome:
      "More than they paid in if promised benefits are paid in full. Without a fix, taxes would cover 83% of benefits in 2034, falling to 65% by 2100.",
  },
];

// Combined retirement and disability funds. The 1983 and 1984 reports are left
// out because they projected no run-out date within 75 years.
export const historicalProjections = [
  [1985, 2049],
  [1986, 2051],
  [1987, 2051],
  [1988, 2048],
  [1989, 2046],
  [1990, 2043],
  [1991, 2041],
  [1992, 2036],
  [1993, 2036],
  [1994, 2029],
  [1995, 2030],
  [1996, 2029],
  [1997, 2029],
  [1998, 2032],
  [1999, 2034],
  [2000, 2037],
  [2001, 2038],
  [2002, 2041],
  [2003, 2042],
  [2004, 2042],
  [2005, 2041],
  [2006, 2040],
  [2007, 2041],
  [2008, 2041],
  [2009, 2037],
  [2010, 2037],
  [2011, 2036],
  [2012, 2033],
  [2013, 2033],
  [2014, 2033],
  [2015, 2034],
  [2016, 2034],
  [2017, 2034],
  [2018, 2034],
  [2019, 2035],
  [2020, 2035],
  [2021, 2034],
  [2022, 2035],
  [2023, 2034],
  [2024, 2035],
  [2025, 2034],
  [2026, 2034],
].map(([year, depletion]) => ({ year, depletion }));
