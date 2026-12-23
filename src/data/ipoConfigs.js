// Configuration registry and date/float utilities for the Mega-Cap IPOs
// index inclusion visualizer. Adding a new mega-cap IPO requires only adding
// a config entry here and registering its key in `IPO_ORDER`.

export const US_MARKET_HOLIDAYS = [
  // 2026
  "2026-06-19", // Juneteenth
  "2026-07-03", // Independence Day (observed)
  "2026-09-07", // Labor Day
  "2026-11-26", // Thanksgiving
  "2026-12-25", // Christmas
  // 2027
  "2027-01-01", // New Year's Day
  "2027-01-18", // MLK Day
  "2027-02-15", // Washington's Birthday
  "2027-03-26", // Good Friday
  "2027-05-31", // Memorial Day
  "2027-06-18", // Juneteenth (observed)
  "2027-07-05", // Independence Day (observed)
  "2027-09-06", // Labor Day
  "2027-11-25", // Thanksgiving
  "2027-12-24", // Christmas (observed)
  // 2028
  "2028-01-17", // MLK Day
];

export const isTradingDay = (date) => {
  const day = date.getDay();
  if (day === 0 || day === 6) return false;

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const dayOfMonth = String(date.getDate()).padStart(2, "0");
  const dateString = `${year}-${month}-${dayOfMonth}`;

  return !US_MARKET_HOLIDAYS.includes(dateString);
};

export const generateTradingDates = (startDateStr, endDateStr) => {
  const startDate = new Date(`${startDateStr}T00:00:00`);
  const endDate = new Date(`${endDateStr}T00:00:00`);
  const dates = [];
  const currentDate = new Date(startDate);
  while (currentDate <= endDate) {
    if (isTradingDay(currentDate)) {
      const year = currentDate.getFullYear();
      const month = String(currentDate.getMonth() + 1).padStart(2, "0");
      const dayOfMonth = String(currentDate.getDate()).padStart(2, "0");
      dates.push(`${year}-${month}-${dayOfMonth}`);
    }
    currentDate.setDate(currentDate.getDate() + 1);
  }
  return dates;
};

const toUtcDayMs = (dateStr) => {
  const [year, month, day] = dateStr.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
};

export const calendarDaysBetween = (startDateStr, endDateStr) =>
  Math.round((toUtcDayMs(endDateStr) - toUtcDayMs(startDateStr)) / 86400000);

// Current NY market calendar date (YYYY-MM-DD), shared by chart lines,
// timeline divider, and past/future UI splits so they never disagree.
export const getTodayCalendarStr = () => {
  const today = new Date(
    new Date().toLocaleString("en-US", { timeZone: "America/New_York" }),
  );
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const dayVal = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${dayVal}`;
};

// Snaps to the most recent trading day on/before today's NY calendar date
// (e.g. a weekend "today" snaps back to the prior Friday).
export const getTodayIndex = (dates) => {
  if (!dates || dates.length === 0) return 0;
  const todayStr = getTodayCalendarStr();
  const index = dates.findIndex((d) => d >= todayStr);
  if (index === -1) {
    return dates.length - 1;
  }
  if (dates[index] === todayStr) {
    return index;
  }
  if (index === 0) {
    return 0;
  }
  return index - 1;
};

// The float indexes actually weight on for a given date: the real float as of
// the most recent quarterly review on/before that date. Before the first
// post-IPO review this stays at the inclusion-day float.
export const indexFloatPercentForDate = (
  config,
  dateStr,
  floatToggleEnabled,
) => {
  const lastReview = config.indexReviewDates
    .filter((reviewDate) => reviewDate <= dateStr)
    .pop();
  const effectiveDate = lastReview || config.ipoDate;
  return config.floatPercentForDay(
    calendarDaysBetween(config.ipoDate, effectiveDate),
    floatToggleEnabled,
  );
};

// Shared benchmark constants in display order.
export const INDEX_BENCHMARKS = [
  {
    id: "vti",
    name: "Broad Market Index",
    shortLabel: "Broad Market Est. Weight",
    chartLabel: "Broad Market Est. Weight (%)",
    aumB: 3000, // $3.0 Trillion AUM (CRSP US Total Market)
    marketCapB: 55000, // $55 Trillion
    exampleFunds: "VTI, ITOT, VTSAX, FSKAX",
    colorKey: "indigo",
    cardBorderColor: "rgba(96, 165, 250, 0.35)",
    cardGradient:
      "linear-gradient(135deg, rgba(96, 165, 250, 0.08) 0%, rgba(96, 165, 250, 0.02) 100%)",
    weightingType: "freeFloat",
    weightingRule:
      "Free-float market cap weighted. The index weight scales dynamically with the public float percentage.",
  },
  {
    id: "vt",
    name: "Global All Cap",
    shortLabel: "Global All Cap Est. Weight",
    chartLabel: "Global All Cap Est. Weight (%)",
    aumB: 2400, // $2.4 Trillion AUM (FTSE Global All Cap)
    marketCapB: 91667, // $91.67 Trillion (~60% US weight alignment)
    exampleFunds: "VT, VTWAX",
    colorKey: "emerald",
    cardBorderColor: "rgba(16, 185, 129, 0.35)",
    cardGradient:
      "linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(16, 185, 129, 0.02) 100%)",
    weightingType: "freeFloat",
    weightingRule:
      "Free-float market cap weighted. Represented in the global index based on free-float market cap relative to global total.",
  },
  {
    id: "qqq",
    name: "Nasdaq-100",
    shortLabel: "Nasdaq-100 Est. Weight",
    chartLabel: "Nasdaq-100 Est. Weight (%)",
    aumB: 800, // $800 Billion AUM (Nasdaq-100)
    marketCapB: 25000, // $25 Trillion
    exampleFunds: "QQQ, QQQM",
    colorKey: "purple",
    cardBorderColor: "rgba(212, 175, 87, 0.35)",
    cardGradient:
      "linear-gradient(135deg, rgba(212, 175, 87, 0.08) 0%, rgba(212, 175, 87, 0.02) 100%)",
    weightingType: "qqq3x",
    weightingRule:
      "Subject to Nasdaq-100 float-constrained rules. The index weight is capped based on a maximum of 3x the public float market cap if the float is under 33.33%, transitioning to full market cap weighting thereafter.",
  },
  {
    id: "sp500",
    name: "S&P 500",
    shortLabel: "S&P 500 Est. Weight",
    chartLabel: "S&P 500 Est. Weight (%)",
    aumB: 16000, // $16.0 Trillion AUM (S&P 500)
    marketCapB: 45000, // $45 Trillion
    exampleFunds: "SPY, VOO, VFIAX, FXAIX",
    colorKey: "amber",
    cardBorderColor: "rgba(245, 158, 11, 0.35)",
    cardGradient:
      "linear-gradient(135deg, rgba(245, 158, 11, 0.08) 0%, rgba(245, 158, 11, 0.02) 100%)",
    weightingType: "freeFloat",
    weightingRule:
      "Free-float market cap weighted. Weighting dynamically adjusts as lockup shares expire and public float increases.",
  },
];

// SpaceX recorded daily closes (source: Yahoo Finance daily history,
// cross-checked with MacroTrends, CNBC, and StockAnalysis).
const SPCX_ACTUALS = {
  ipoPrice: 135,
  isSample: false,
  asOf: "2026-12-22",
  closes: {
    "2026-06-12": 160.95,
    "2026-06-15": 192.5,
    "2026-06-16": 201.8,
    "2026-06-17": 191.82,
    "2026-06-18": 185.0,
    "2026-06-22": 154.6,
    "2026-06-23": 156.11,
    "2026-06-24": 154.54,
    "2026-06-25": 153.0,
    "2026-06-26": 153.23,
    "2026-06-29": 164.19,
    "2026-06-30": 170.86,
    "2026-07-01": 157.54,
    "2026-07-02": 162.0,
    "2026-07-06": 160.42,
    "2026-07-07": 149.47,
    "2026-07-08": 148.3,
    "2026-07-09": 152.16,
    "2026-07-10": 145.3,
    "2026-07-13": 139.14,
    "2026-07-14": 136.08,
    "2026-07-15": 135.27,
    "2026-07-16": 131.11,
    "2026-07-17": 123.99,
    "2026-07-20": 119.85,
    "2026-07-21": 123.54,
    "2026-07-22": 115.26,
    "2026-07-23": 118.24,
    "2026-07-24": 115.07,
    "2026-07-27": 113.5,
    "2026-07-28": 116.41,
    "2026-07-29": 112.55,
    "2026-07-30": 112.2,
    "2026-07-31": 108.37,
    "2026-08-03": 114.53,
    "2026-08-04": 125.33,
    "2026-08-05": 108.27,
    "2026-08-06": 114.92,
    "2026-08-07": 133.11,
    "2026-08-10": 138.74,
    "2026-08-11": 133.29,
    "2026-08-12": 146.15,
    "2026-08-13": 141.29,
    "2026-08-14": 140.0,
    "2026-08-17": 146.23,
    "2026-08-18": 143.34,
    "2026-08-19": 139.65,
    "2026-08-20": 134.0,
    "2026-08-21": 136.97,
    "2026-08-24": 135.0,
    "2026-08-25": 137.95,
    "2026-08-26": 139.63,
    "2026-08-27": 140.87,
    "2026-08-28": 141.5,
    "2026-08-31": 143.69,
    "2026-09-01": 142.23,
    "2026-09-02": 140.71,
    "2026-09-03": 149.74,
    "2026-09-04": 147.95,
    "2026-09-08": 153.47,
    "2026-09-09": 147.55,
    "2026-09-10": 148.18,
    "2026-09-11": 151.21,
    "2026-09-14": 148.15,
    "2026-09-15": 143.49,
    "2026-09-16": 150.88,
    "2026-09-17": 154.81,
    "2026-09-18": 152.71,
    "2026-09-21": 151.85,
    "2026-09-22": 154.72,
    "2026-09-23": 148.36,
    "2026-09-24": 148.03,
    "2026-09-25": 148.68,
    "2026-09-28": 145.47,
    "2026-09-29": 149.24,
    "2026-09-30": 150.86,
    "2026-10-01": 148.07,
    "2026-10-02": 158.96,
    "2026-10-05": 171.09,
    "2026-10-06": 171.92,
    "2026-10-07": 167.6,
    "2026-10-08": 160.57,
    "2026-10-09": 162.57,
    "2026-10-12": 163.42,
    "2026-10-13": 156.54,
    "2026-10-14": 152.16,
    "2026-10-15": 148.62,
    "2026-10-16": 146.03,
    "2026-10-19": 147.96,
    "2026-10-20": 147.79,
    "2026-10-21": 159.31,
    "2026-10-22": 144.75,
    "2026-10-23": 147.49,
    "2026-10-26": 146.9,
    "2026-10-27": 148.58,
    "2026-10-28": 145.23,
    "2026-10-29": 143.89,
    "2026-10-30": 134.72,
    "2026-11-02": 136.37,
    "2026-11-03": 141.31,
    "2026-11-04": 135.92,
    "2026-11-05": 123.62,
    "2026-11-06": 134.27,
    "2026-11-09": 142.07,
    "2026-11-10": 143.09,
    "2026-11-11": 139.75,
    "2026-11-12": 139.94,
    "2026-11-13": 139.11,
    "2026-11-16": 137.36,
    "2026-11-17": 141.7,
    "2026-11-18": 143.5,
    "2026-11-19": 138.43,
    "2026-11-20": 127.79,
    "2026-11-23": 133.35,
    "2026-11-24": 125.81,
    "2026-11-25": 127.44,
    "2026-11-27": 133.59,
    "2026-11-30": 137.92,
    "2026-12-01": 137.5,
    "2026-12-02": 139.87,
    "2026-12-03": 138.74,
    "2026-12-04": 132.01,
    "2026-12-07": 128.2,
    "2026-12-08": 135.13,
    "2026-12-09": 137.98,
    "2026-12-10": 139.22,
    "2026-12-11": 144.76,
    "2026-12-14": 146.95,
    "2026-12-15": 149.25,
    "2026-12-16": 147.21,
    "2026-12-17": 152.41,
    "2026-12-18": 154.0,
    "2026-12-21": 151.77,
    "2026-12-22": 150.35,
  },
};

// Actual disclosed initial-inclusion positions for SPCX, sourced from each
// fund's reported holdings shortly after inclusion.
const SPCX_DISCLOSED_LOTS = {
  vti: { date: "2026-06-18", buyPrice: 185.0, sharesB: 0.018738438 },
  vt: { date: "2026-06-18", buyPrice: 185.0, sharesB: 0.000441613 },
  qqq: { date: "2026-07-06", buyPrice: 160.42, sharesB: 0.039678634 },
};

// Anthropic recorded daily closes (source: Investing.com / Yahoo Finance
// daily history from Nov 19, 2026 debut through Dec 22, 2026).
const ANT_ACTUALS = {
  ipoPrice: 83,
  isSample: false,
  asOf: "2026-12-22",
  closes: {
    "2026-11-19": 97.17,
    "2026-11-20": 88.91,
    "2026-11-23": 87.64,
    "2026-11-24": 81.91,
    "2026-11-25": 82.79,
    "2026-11-27": 91.88,
    "2026-11-30": 106.45,
    "2026-12-01": 110.76,
    "2026-12-02": 111.78,
    "2026-12-03": 121.04,
    "2026-12-04": 126.0,
    "2026-12-07": 115.68,
    "2026-12-08": 116.8,
    "2026-12-09": 118.47,
    "2026-12-10": 116.2,
    "2026-12-11": 121.64,
    "2026-12-14": 123.21,
    "2026-12-15": 129.22,
    "2026-12-16": 131.4,
    "2026-12-17": 137.5,
    "2026-12-18": 155.07,
    "2026-12-21": 148.5,
    "2026-12-22": 137.85,
  },
};

export const IPO_ORDER = ["spcx", "ant"];

export const IPO_CONFIGS = {
  spcx: {
    id: "spcx",
    ticker: "SPCX",
    companyName: "SpaceX",
    fullCompanyName: "Space Exploration Technologies Corp.",
    ipoDate: "2026-06-12",
    endDate: "2027-07-31",
    ipoPrice: 135,
    defaultPrice: 185,
    priceSlider: { min: 25, max: 500, step: 5 },
    impliedSharesB: 13.17,
    listedSharesB: 7.57,
    listedSharesNote: "* % of 7.57B index-eligible listed shares",
    indexReviewDates: ["2026-09-18", "2026-12-18", "2027-03-19", "2027-06-17"],
    floatToggle: {
      paramKey: "bonus",
      label: "Simulate 10% Q2 Performance Unlock",
      tooltipTitle: "Q2 Performance Bonus Criteria",
      tooltipBody:
        "An additional 10% lockup tranche unlocks if the SPCX stock price closes at or above $175.50 (30% above the $135 IPO price) for at least 5 of the 10 consecutive trading days ending on the Q2 earnings release date. (Did not trigger in Q2 — toggle models the counterfactual.)",
      defaultValue: false,
    },
    floatPercentForDay: (calendarDays, includePerformanceBonus) => {
      let currentFloat = 5.0;

      if (calendarDays >= 180) {
        currentFloat = 100.0;
      } else if (calendarDays >= 135) {
        currentFloat = 46.8;
      } else if (calendarDays >= 120) {
        currentFloat = 39.8;
      } else if (calendarDays >= 105) {
        currentFloat = 32.8;
      } else if (calendarDays >= 90) {
        currentFloat = 25.8;
      } else if (calendarDays >= 70) {
        currentFloat = 18.8;
      } else if (calendarDays >= 55) {
        currentFloat = 11.8; // actual: 2026-08-06 unlock, 911.5M shares
      }

      if (includePerformanceBonus && calendarDays >= 55) {
        currentFloat = Math.min(100.0, currentFloat + 10.0);
      }

      return currentFloat;
    },
    inclusions: {
      vti: {
        executionDate: "2026-06-18",
        effectiveDate: "2026-06-18",
        inclusionLabel: "June 18, 2026",
        isIncluded: (dateStr, tradingDaysSinceIpo) => tradingDaysSinceIpo >= 5,
        inclusionRule:
          "Fast-track inclusion after the close of the 5th trading day. Must exceed the small-cap market capitalization breakpoint and pass standard investability screens.",
      },
      vt: {
        executionDate: "2026-06-18",
        effectiveDate: "2026-06-18",
        inclusionLabel: "June 18, 2026",
        isIncluded: (dateStr, tradingDaysSinceIpo) => tradingDaysSinceIpo >= 5,
        inclusionRule:
          "Fast-track inclusion after the close of the 5th trading day. With a low initial float (~5%), it must exceed 10x the regional inclusion threshold and have an expectation that public voting rights will surpass 5% within 12 months upon lockup expiry.",
      },
      qqq: {
        executionDate: "2026-07-06",
        effectiveDate: "2026-07-07",
        inclusionLabel: "July 6, 2026",
        isIncluded: (dateStr, tradingDaysSinceIpo) => tradingDaysSinceIpo >= 16,
        inclusionRule:
          'Fast-track inclusion added "after 15 trading days." Index funds execute the buy at the close of the 15th trading day (July 6). Requires ranking among the largest companies by total market cap. Subject to float-constrained weighting limits until lockup expirations.',
      },
      sp500: {
        executionDate: "2027-06-17",
        effectiveDate: "2027-06-21",
        inclusionLabel: "June 21, 2027",
        isIncluded: (
          dateStr,
          tradingDaysSinceIpo,
          calendarDays,
          sp500Profitable,
        ) => dateStr >= "2027-06-21" && sp500Profitable,
        inclusionRule:
          "Standard seasoning requirement of at least 1 year (365 days) of active trading before eligibility, executing at the June 17 close (effective June 21 open due to the June 18 Juneteenth Observed holiday). Must also meet strict profitability requirements (positive recent quarter and positive sum of last 4 quarters).",
      },
    },
    actuals: SPCX_ACTUALS,
    disclosedLots: SPCX_DISCLOSED_LOTS,
    events: [
      {
        date: "2026-06-12",
        title: "SPCX IPO",
        description:
          "Initial Public Offering. Very small initial float (~5%) created scarcity.",
        type: "neutral",
      },
      {
        date: "2026-06-18",
        title: "Total Market & Russell Fast-Track Inclusion",
        description:
          "Included after the close of the 5th trading day. (Note: June 19 is Juneteenth market holiday).",
        type: "upward",
      },
      {
        date: "2026-07-06",
        title: "Nasdaq-100 Fast-Track Inclusion",
        description:
          "Added after 15 trading days — index funds execute at the close of the 15th trading day (July 6). Subject to the new 3x float-constrained weighting methodology.",
        type: "upward",
      },
      {
        date: "2026-08-06",
        title: "Earnings-Based Release",
        description:
          "911.5M shares unlocked 2 days after Q2 earnings, taking free float from ~4.9% to ~11.8%. Passed without an insider rout — the stock rose. Index funds did not buy here: the float update waited for the September 18 review.",
        type: "downward",
      },
      {
        date: "2026-08-21",
        title: "70-Day Lockup Expiry",
        description: "First staggered release tranche (~7% float increase).",
        type: "downward",
      },
      {
        date: "2026-09-10",
        title: "90-Day Lockup Expiry",
        description: "Second staggered release tranche (~7% float increase).",
        type: "downward",
      },
      {
        date: "2026-09-18",
        title: "Q3 Index Review — Float Update Implemented",
        description:
          "CRSP, FTSE Russell, and Nasdaq-100 all reweighted at the close of the third Friday, applying the 55-, 70-, and 90-day tranches at once. This was the forced buying, not the expiry dates: 335.7M shares traded, roughly 4x the surrounding daily average and the heaviest session since IPO week. TD Securities had called for SPCX's Nasdaq-100 weight to go from ~1% to above 3.5% as the 3x float cap released.",
        type: "upward",
      },
      {
        date: "2026-09-25",
        title: "105-Day Lockup Expiry",
        description: "Third staggered release tranche (~7% float increase).",
        type: "downward",
      },
      {
        date: "2026-10-10",
        title: "120-Day Lockup Expiry",
        description: "Fourth staggered release tranche (~7% float increase).",
        type: "downward",
      },
      {
        date: "2026-10-25",
        title: "135-Day Lockup Expiry",
        description: "Fifth staggered release tranche (~7% float increase).",
        type: "downward",
      },
      {
        date: "2026-12-09",
        title: "180-Day Lockup Expiry",
        description:
          "~797.6M Class A shares unlock after the Dec 8 close (including untriggered Q2 performance shares that rolled over). Elon Musk's ~6.4B shares remain under a separate 366-day lockup until June 12, 2027.",
        type: "downward",
      },
      {
        date: "2026-12-18",
        title: "Q4 Index Review — Float Update Implemented",
        description:
          "Second reweighting lump: the 105-, 120-, 135-, and 180-day tranches all reached index books at the close, taking SPCX to full float. SPCX closed at $154.00 on 383.9M shares, roughly 3.5x its recent daily volume.",
        type: "upward",
      },
      {
        date: "2027-06-21",
        title: "S&P 500 Inclusion",
        description:
          "Eligible for S&P 500 after 1 year of trading seasoning (executing at the June 17 close, effective June 21 open due to the June 18 Juneteenth Observed holiday).",
        type: "upward",
      },
    ],
    assumptions: [
      {
        title: "Earnings Dates",
        body: "Q2 2026 earnings landed on August 4, 2026, with the 911.5M-share release on August 6 — those two are actual. Later quarterly earnings dates remain assumptions for visualization purposes, and shifting them would shift the earnings-based lockup releases with them.",
      },
      {
        title: "Index Implementation Lag",
        body: "A lockup expiry is not a corporate action, so index providers do not reweight on the expiry date — they apply the new float at the next quarterly review (after the close of the third Friday of March, June, September, and December). The float line therefore steps ahead of the weight lines, and the forced buying lands in lumps at the review dates rather than on each expiry.",
      },
      {
        title: "Float Schedule",
        body: "The 55-day step is actual — the August 6, 2026 expiry freed 911.5M shares and took free float from ~4.9% to ~11.8% of shares outstanding. The later tranches are still ~7pp-per-tranche assumptions, rebased onto that observed first step.",
      },
      {
        title: "Market Capitalization",
        body: "This simulation assumes that the aggregate market capitalization of the existing index constituents remains constant while SPCX's market capitalization and float vary.",
      },
    ],
  },

  ant: {
    id: "ant",
    ticker: "ANT",
    companyName: "Anthropic",
    fullCompanyName: "Anthropic, PBC",
    ipoDate: "2026-11-19",
    endDate: "2028-01-31",
    ipoPrice: 83,
    defaultPrice: 125,
    priceSlider: { min: 25, max: 350, step: 5 },
    impliedSharesB: 13.37, // 13.22B post-IPO Class A + Class N + 0.147B exercised greenshoe
    listedSharesB: 7.73, // 7.583B base Class A + 0.147B exercised greenshoe
    listedSharesNote:
      "* % of 7.73B listed Class A shares (excl. 5.64B unlisted Class N)",
    indexReviewDates: ["2027-03-19", "2027-06-17", "2027-09-17", "2027-12-17"],
    floatToggle: {
      paramKey: "earlyUnlock",
      label: "Include Day-1 10% Employee Unlock (+315M)",
      tooltipTitle: "Day-1 Early Employee Release",
      tooltipBody:
        "Anthropic's S-1 allowed non-founder employees, officers, and directors to sell up to 10% of locked-up shares (up to ~315M shares, or +4.1% of listed Class A) starting on the first trading day. Toggle to include those shares in index-eligible free float before the 180-day lockup expiry.",
      defaultValue: false,
    },
    floatPercentForDay: (calendarDays, includeEarlyUnlock) => {
      let currentFloat = 14.6; // 1.127B IPO Class A (incl. 147M greenshoe) / 7.73B

      if (calendarDays >= 365) {
        currentFloat = 100.0; // Nov 19, 2027: 365-day co-founder & >0.5% holder lockup
      } else if (calendarDays >= 180) {
        currentFloat = 65.0; // May 18, 2027: 180-day standard lockup expiry
      } else if (calendarDays >= 110) {
        currentFloat = 31.3; // Mar 9, 2027: post-FY2026 earnings window (modeled)
      } else if (calendarDays >= 75) {
        currentFloat = 24.3; // Feb 2, 2027: 4th staggered calendar tranche
      } else if (calendarDays >= 61) {
        currentFloat = 21.7; // Jan 19, 2027: 3rd staggered tranche (+203M Class A)
      } else if (calendarDays >= 47) {
        currentFloat = 19.1; // Jan 5, 2027: 2nd staggered tranche (+174M Class A)
      } else if (calendarDays >= 26) {
        currentFloat = 16.8; // Dec 15, 2026: 1st staggered tranche (+174M Class A)
      }

      if (includeEarlyUnlock && calendarDays < 180) {
        currentFloat = Math.min(100.0, Number((currentFloat + 4.1).toFixed(1)));
      }

      return currentFloat;
    },
    inclusions: {
      vti: {
        executionDate: "2026-11-25",
        effectiveDate: "2026-11-25",
        inclusionLabel: "November 25, 2026",
        isIncluded: (dateStr, tradingDaysSinceIpo) => tradingDaysSinceIpo >= 5,
        inclusionRule:
          "Fast-track inclusion after the close of the 5th trading day (November 25, 2026, just ahead of Thanksgiving). Must exceed the small-cap market capitalization breakpoint and pass standard investability screens.",
      },
      vt: {
        executionDate: "2026-12-18",
        effectiveDate: "2026-12-21",
        inclusionLabel: "December 21, 2026",
        isIncluded: (dateStr) => dateStr >= "2026-12-21",
        inclusionRule:
          "FTSE Russell deferred fast-entry from the Thanksgiving week 5-day window to align with the December quarterly review (executing at the December 18 close, effective at the December 21 open) to minimize turnover.",
      },
      qqq: {
        executionDate: "2026-12-18",
        effectiveDate: "2026-12-21",
        inclusionLabel: "December 21, 2026",
        isIncluded: (dateStr) => dateStr >= "2026-12-21",
        inclusionRule:
          "Announced December 3, 2026 under Nasdaq's updated Fast Entry provisions alongside the annual reconstitution. Executes at the December 18 close (effective prior to the December 21 open) and is subject to the 3x float-constrained weighting cap.",
      },
      sp500: {
        executionDate: "2027-12-17",
        effectiveDate: "2027-12-20",
        inclusionLabel: "December 20, 2027",
        isIncluded: (
          dateStr,
          tradingDaysSinceIpo,
          calendarDays,
          sp500Profitable,
        ) => dateStr >= "2027-12-20" && sp500Profitable,
        inclusionRule:
          "Standard 12-month trading seasoning plus positive GAAP earnings in the most recent quarter and trailing four quarters (executing at the December 17 close, effective December 20 open). While PBC and multi-class governance do not block eligibility, S&P declined to waive the 1-year rule and non-cash convertible charges drove a large 2026 GAAP loss.",
      },
    },
    actuals: ANT_ACTUALS,
    disclosedLots: {},
    events: [
      {
        date: "2026-11-19",
        title: "ANT IPO",
        description:
          "1.127B Class A shares (incl. 147M greenshoe) sold at $83/share (~14.6% of 7.73B listed Class A), alongside 5.64B unlisted Class N shares and up to 315M Day-1 10% non-founder employee shares.",
        type: "neutral",
      },
      {
        date: "2026-11-25",
        title: "Broad Market (CRSP/VTI) Fast-Track Inclusion",
        description:
          "Included after the close of the 5th trading day, just ahead of the Thanksgiving holiday.",
        type: "upward",
      },
      {
        date: "2026-12-15",
        title: "First Staggered Lockup Expiry",
        description:
          "Up to 303M shares (~174M Class A / ~129M Class N) unlock for early pre-IPO holders. Too late for the December 18 index cutoff, so index reweighting waits for Q1 2027.",
        type: "downward",
      },
      {
        date: "2026-12-18",
        title: "Nasdaq-100 & FTSE Global All Cap Inclusion",
        description:
          "Nasdaq-100 fast-entry (announced Dec 3) and Thanksgiving-deferred FTSE Global fast-entry both executed at the December 18 close (effective Dec 21 open). JPMorgan raised its passive-demand estimate from ~$12.7B to ~$19B. ANT closed at a record $155.07 (+12.8%) on ~566M shares (~$88B traded), then fell 4.2% on Dec 21, its first day in the index, and another 7.2% on Dec 22.",
        type: "upward",
      },
      {
        date: "2027-01-05",
        title: "Second Staggered Lockup Expiry",
        description:
          "Up to 303M shares (~174M Class A / ~129M Class N) become eligible for sale.",
        type: "downward",
      },
      {
        date: "2027-01-19",
        title: "Third Staggered Lockup Expiry",
        description:
          "Up to 353M shares (~203M Class A / ~150M Class N) unlock under the Form 424B4 staggered schedule.",
        type: "downward",
      },
      {
        date: "2027-02-02",
        title: "Fourth Staggered Lockup Expiry",
        description:
          "Fourth calendar-printed staggered lockup tranche: up to 353M shares (~203M Class A / ~150M Class N).",
        type: "downward",
      },
      {
        date: "2027-03-09",
        title: "Post-FY2026 Earnings Release (Modeled)",
        description:
          "First post-earnings lockup release window following full-year 2026 results.",
        type: "downward",
      },
      {
        date: "2027-03-19",
        title: "Q1 Index Review — Float Update Implemented",
        description:
          "All Dec 15 through early-March tranches reach index books at once, lifting QQQ near or past the 33.33% float threshold where the 3x float cap releases.",
        type: "upward",
      },
      {
        date: "2027-05-18",
        title: "180-Day Lockup Expiry",
        description:
          "Standard 180-day lockup expires for pre-IPO institutional holders and employees; co-founders and >0.5% holders remain locked until Day 365.",
        type: "downward",
      },
      {
        date: "2027-06-17",
        title: "Q2 Index Review — 180-Day Float Update Implemented",
        description:
          "Index providers absorb the 180-day lockup release at the June 17 close (one day early due to the June 18 Juneteenth Observed holiday).",
        type: "upward",
      },
      {
        date: "2027-11-19",
        title: "365-Day Co-Founder & Major Holder Lockup Expiry",
        description:
          "One-year restrictions lift on co-founders and >0.5% stakeholders, moving ANT toward 100% public Class A float.",
        type: "downward",
      },
      {
        date: "2027-12-17",
        title: "Q4 Index Review & Earliest S&P 500 Eligibility",
        description:
          "Remaining float updates reach index books, and ANT clears the 1-year trading seasoning mark for S&P 500 consideration if GAAP profitability is met.",
        type: "upward",
      },
    ],
    assumptions: [
      {
        title: "Five-Class Share Structure",
        body: "Post-IPO basic shares total ~13.37B: 7.73B listed Class A (incl. the exercised 147M greenshoe) and 5.64B unlisted non-voting Class N (~17.62B fully diluted with options, RSUs, and convertibles). Control rests in single Class F (founder 50.1% vote) and Class T (Long-Term Benefit Trust board appointment) shares. Indexes weight on the 7.73B listed Class A share count.",
      },
      {
        title: "Index Cutoff & Implementation Lag",
        body: "Lockup expirations wait for the next quarterly index review. Because the December 15 unlock misses the late-November snapshot cutoff for the December 18 reconstitution, the Dec 15, Jan 5, Jan 19, and Feb 2 tranches accumulate into the March 19, 2027 Q1 review.",
      },
      {
        title: "Staggered & Earnings-Gated Lockup Schedule",
        body: "The Form 424B4 Dec 15, Jan 5, Jan 19, and Feb 2 tranches are based on disclosed prospectus schedules; the March post-FY2026 earnings step and the exact Class A percentages at the 180-day and 365-day marks are modeled assumptions.",
      },
      {
        title: "Market Capitalization",
        body: "This simulation assumes that the aggregate market capitalization of the existing index constituents remains constant while ANT's market capitalization and float vary.",
      },
    ],
  },
};
