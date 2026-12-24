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
    name: "US total market",
    shortLabel: "US total market weight",
    chartLabel: "US total market (%)",
    aumB: 3000, // $3.0 Trillion AUM (CRSP US Total Market)
    marketCapB: 55000, // $55 Trillion
    exampleFunds: "VTI, ITOT, VTSAX, FSKAX",
    colorKey: "indigo",
    cardBorderColor: "rgba(96, 165, 250, 0.35)",
    cardGradient:
      "linear-gradient(135deg, rgba(96, 165, 250, 0.08) 0%, rgba(96, 165, 250, 0.02) 100%)",
    weightingType: "freeFloat",
    weightingRule:
      "By the market value of its publicly traded shares, so the weight grows as the float grows.",
  },
  {
    id: "vt",
    name: "Global stock market",
    shortLabel: "Global stock market weight",
    chartLabel: "Global stock market (%)",
    aumB: 2400, // $2.4 Trillion AUM (FTSE Global All Cap)
    marketCapB: 91667, // $91.67 Trillion (~60% US weight alignment)
    exampleFunds: "VT, VTWAX",
    colorKey: "emerald",
    cardBorderColor: "rgba(16, 185, 129, 0.35)",
    cardGradient:
      "linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(16, 185, 129, 0.02) 100%)",
    weightingType: "freeFloat",
    weightingRule:
      "By the market value of its publicly traded shares, as a share of the whole global market.",
  },
  {
    id: "qqq",
    name: "Nasdaq-100",
    shortLabel: "Nasdaq-100 weight",
    chartLabel: "Nasdaq-100 (%)",
    aumB: 800, // $800 Billion AUM (Nasdaq-100)
    marketCapB: 25000, // $25 Trillion
    exampleFunds: "QQQ, QQQM",
    colorKey: "purple",
    cardBorderColor: "rgba(212, 175, 87, 0.35)",
    cardGradient:
      "linear-gradient(135deg, rgba(212, 175, 87, 0.08) 0%, rgba(212, 175, 87, 0.02) 100%)",
    weightingType: "qqq3x",
    weightingRule:
      "By full market value once at least 33.33% of shares are publicly traded. Below that, the weight is capped at 3x the value of the public float.",
  },
  {
    id: "sp500",
    name: "S&P 500",
    shortLabel: "S&P 500 weight",
    chartLabel: "S&P 500 (%)",
    aumB: 16000, // $16.0 Trillion AUM (S&P 500)
    marketCapB: 45000, // $45 Trillion
    exampleFunds: "SPY, VOO, VFIAX, FXAIX",
    colorKey: "amber",
    cardBorderColor: "rgba(245, 158, 11, 0.35)",
    cardGradient:
      "linear-gradient(135deg, rgba(245, 158, 11, 0.08) 0%, rgba(245, 158, 11, 0.02) 100%)",
    weightingType: "freeFloat",
    weightingRule:
      "By the market value of its publicly traded shares, so the weight grows as lockups end.",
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
    listedSharesNote: "Percent of the 7.57B listed shares that indexes count",
    indexReviewDates: ["2026-09-18", "2026-12-18", "2027-03-19", "2027-06-17"],
    floatToggle: {
      paramKey: "bonus",
      label: "Add the 10% Q2 performance unlock",
      tooltipTitle: "Q2 performance unlock",
      tooltipBody:
        "Another 10% of shares would have unlocked if SPCX had closed at or above $175.50 (30% above the $135 IPO price) on at least 5 of the 10 trading days ending on the Q2 earnings date. That didn't happen. Turn this on to see what would have changed.",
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
          "Fast-tracked after the close of the 5th trading day. The company must be larger than the small-cap cutoff and pass the index's standard screens.",
      },
      vt: {
        executionDate: "2026-06-18",
        effectiveDate: "2026-06-18",
        inclusionLabel: "June 18, 2026",
        isIncluded: (dateStr, tradingDaysSinceIpo) => tradingDaysSinceIpo >= 5,
        inclusionRule:
          "Fast-tracked after the close of the 5th trading day. Because its float started so low (about 5%), it must be more than 10x the regional size cutoff, and public voting rights must be expected to pass 5% within 12 months as lockups end.",
      },
      qqq: {
        executionDate: "2026-07-06",
        effectiveDate: "2026-07-07",
        inclusionLabel: "July 6, 2026",
        isIncluded: (dateStr, tradingDaysSinceIpo) => tradingDaysSinceIpo >= 16,
        inclusionRule:
          "Fast-tracked after 15 trading days, so index funds bought at the close on July 6. The company must rank among the largest by total market value. Its weight is limited until lockups end and the float grows.",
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
          "Needs at least 1 year of trading and must meet the S&P 500 profit rule: positive earnings in the latest quarter and in total over the latest four. Funds would buy at the June 17 close, and it would join at the June 21 open. Markets are closed June 18 for Juneteenth.",
      },
    },
    actuals: SPCX_ACTUALS,
    disclosedLots: SPCX_DISCLOSED_LOTS,
    events: [
      {
        date: "2026-06-12",
        title: "SPCX IPO",
        description:
          "SpaceX went public with only about 5% of its shares available to trade.",
        type: "neutral",
      },
      {
        date: "2026-06-18",
        title: "Joins total market and Russell indexes",
        description:
          "Fast-tracked after the close of the 5th trading day. Markets were closed the next day, June 19, for Juneteenth.",
        type: "upward",
      },
      {
        date: "2026-07-06",
        title: "Joins the Nasdaq-100",
        description:
          "Fast-tracked after 15 trading days. Index funds bought at the July 6 close, with the weight capped at 3x the value of the public float.",
        type: "upward",
      },
      {
        date: "2026-08-06",
        title: "First unlock after earnings",
        description:
          "911.5M shares unlocked 2 days after Q2 earnings, raising the float from about 4.9% to about 11.8%. The stock rose that day. Index funds didn't buy yet, because the new float wasn't counted until the September 18 review.",
        type: "downward",
      },
      {
        date: "2026-08-21",
        title: "70-day lockup ends",
        description:
          "The first scheduled unlock, adding about 7 percentage points to the float.",
        type: "downward",
      },
      {
        date: "2026-09-10",
        title: "90-day lockup ends",
        description:
          "The second scheduled unlock, adding about 7 percentage points to the float.",
        type: "downward",
      },
      {
        date: "2026-09-18",
        title: "Q3 index review counts the new float",
        description:
          "CRSP, FTSE Russell and the Nasdaq-100 all counted the 55-, 70- and 90-day unlocks at this close. This is when index funds had to buy, not on the unlock dates. 335.7M shares traded, about 4x the daily average around then and the most since IPO week. TD Securities had expected SPCX's Nasdaq-100 weight to go from about 1% to above 3.5% as the 3x float cap lifted.",
        type: "upward",
      },
      {
        date: "2026-09-25",
        title: "105-day lockup ends",
        description:
          "The third scheduled unlock, adding about 7 percentage points to the float.",
        type: "downward",
      },
      {
        date: "2026-10-10",
        title: "120-day lockup ends",
        description:
          "The fourth scheduled unlock, adding about 7 percentage points to the float.",
        type: "downward",
      },
      {
        date: "2026-10-25",
        title: "135-day lockup ends",
        description:
          "The fifth scheduled unlock, adding about 7 percentage points to the float.",
        type: "downward",
      },
      {
        date: "2026-12-09",
        title: "180-day lockup ends",
        description:
          "About 797.6M Class A shares unlocked after the December 8 close, including the Q2 performance shares that hadn't unlocked earlier. Elon Musk's roughly 6.4B shares stay locked up until June 12, 2027, under a separate 366-day lockup.",
        type: "downward",
      },
      {
        date: "2026-12-18",
        title: "Q4 index review counts the rest of the float",
        description:
          "Indexes counted the 105-, 120-, 135- and 180-day unlocks at this close, taking SPCX to full float. It closed at $154.00 with 383.9M shares traded, about 3.5x its recent daily volume.",
        type: "upward",
      },
      {
        date: "2027-06-21",
        title: "Earliest S&P 500 entry",
        description:
          "SPCX can join after 1 year of trading if it meets the profit rule. Funds would buy at the June 17 close, and it would join at the June 21 open. Markets are closed June 18 for Juneteenth.",
        type: "upward",
      },
    ],
    assumptions: [
      {
        title: "Earnings dates",
        body: "The Q2 2026 earnings date (August 4) and the 911.5M-share unlock (August 6) are actual. Later earnings dates are assumed, and the unlocks tied to them would move if the dates did.",
      },
      {
        title: "Delay before indexes react",
        body: "Indexes don't count newly unlocked shares right away. They wait for the next quarterly review, usually after the close on the third Friday of March, June, September and December. So the float line rises before the weight lines, and the forced buying comes in bursts on review dates.",
      },
      {
        title: "Float schedule",
        body: "The 55-day step is actual: the August 6, 2026 unlock freed 911.5M shares and raised the float from about 4.9% to about 11.8%. Each later step up to 135 days is assumed to add about 7 percentage points.",
      },
      {
        title: "Rest of the market",
        body: "The total value of every other company in each index is held constant while SPCX's price and float change.",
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
      "Percent of the 7.73B listed Class A shares. Leaves out 5.64B unlisted Class N shares.",
    indexReviewDates: ["2027-03-19", "2027-06-17", "2027-09-17", "2027-12-17"],
    floatToggle: {
      paramKey: "earlyUnlock",
      label: "Add the day-one employee unlock (up to 315M shares)",
      tooltipTitle: "Day-one employee unlock",
      tooltipBody:
        "Anthropic's S-1 let employees, officers and directors other than the founders sell up to 10% of their locked-up shares from the first trading day. That is up to about 315M shares, or 4.1% of listed Class A. Turn this on to count those shares in the float before the 180-day lockup ends.",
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
          "Fast-tracked after the close of the 5th trading day, November 25, 2026, the day before Thanksgiving. The company must be larger than the small-cap cutoff and pass the index's standard screens.",
      },
      vt: {
        executionDate: "2026-12-18",
        effectiveDate: "2026-12-21",
        inclusionLabel: "December 21, 2026",
        isIncluded: (dateStr) => dateStr >= "2026-12-21",
        inclusionRule:
          "FTSE Russell moved the fast-track entry from Thanksgiving week to the December quarterly review to limit trading. Funds bought at the December 18 close, and ANT joined at the December 21 open.",
      },
      qqq: {
        executionDate: "2026-12-18",
        effectiveDate: "2026-12-21",
        inclusionLabel: "December 21, 2026",
        isIncluded: (dateStr) => dateStr >= "2026-12-21",
        inclusionRule:
          "Announced December 3, 2026 under Nasdaq's updated fast-entry rules, alongside the index's yearly reshuffle. Funds bought at the December 18 close, and ANT joined before the December 21 open. Its weight is capped at 3x the value of the public float.",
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
          "Needs 12 months of trading, plus positive GAAP earnings in the latest quarter and in total over the latest four. Funds would buy at the December 17 close, and it would join at the December 20 open. Being a public benefit corporation with several share classes doesn't rule it out, but S&P declined to waive the 1-year rule, and non-cash charges on convertibles caused a large GAAP loss in 2026.",
      },
    },
    actuals: ANT_ACTUALS,
    disclosedLots: {},
    events: [
      {
        date: "2026-11-19",
        title: "ANT IPO",
        description:
          "Anthropic sold 1.127B Class A shares at $83, including 147M from the underwriters' extra allotment. That is about 14.6% of the 7.73B listed Class A shares. Employees other than the founders could also sell up to 315M shares from day one. Another 5.64B Class N shares aren't listed.",
        type: "neutral",
      },
      {
        date: "2026-11-25",
        title: "Joins the US total market index (CRSP)",
        description:
          "Fast-tracked after the close of the 5th trading day, the day before Thanksgiving.",
        type: "upward",
      },
      {
        date: "2026-12-15",
        title: "First scheduled unlock",
        description:
          "Up to 303M shares held by early investors unlocked (about 174M Class A and 129M Class N). That was too late for the December 18 review, so indexes won't count them until March 2027.",
        type: "downward",
      },
      {
        date: "2026-12-18",
        title: "Joins the Nasdaq-100 and FTSE Global All Cap",
        description:
          "Funds tracking both indexes bought at the December 18 close, and ANT joined at the December 21 open. JPMorgan had raised its estimate of index fund buying from about $12.7B to about $19B. ANT closed at a record $155.07, up 12.8%, with about 566M shares (about $88B) traded. It then fell 4.2% on December 21, its first day in the indexes, and another 7.2% on December 22.",
        type: "upward",
      },
      {
        date: "2027-01-05",
        title: "Second scheduled unlock",
        description:
          "Up to 303M more shares can be sold (about 174M Class A and 129M Class N).",
        type: "downward",
      },
      {
        date: "2027-01-19",
        title: "Third scheduled unlock",
        description:
          "Up to 353M more shares can be sold (about 203M Class A and 150M Class N), as scheduled in the prospectus.",
        type: "downward",
      },
      {
        date: "2027-02-02",
        title: "Fourth scheduled unlock",
        description:
          "Up to 353M more shares can be sold (about 203M Class A and 150M Class N).  This is the fourth unlock date set in the prospectus.",
        type: "downward",
      },
      {
        date: "2027-03-09",
        title: "Unlock after full-year earnings (assumed date)",
        description:
          "The first unlock tied to earnings, after full-year 2026 results.",
        type: "downward",
      },
      {
        date: "2027-03-19",
        title: "Q1 index review counts the new float",
        description:
          "Indexes count every unlock from December 15 through early March at once. That brings the float close to or past 33.33%, the point where the Nasdaq-100's 3x cap lifts.",
        type: "upward",
      },
      {
        date: "2027-05-18",
        title: "180-day lockup ends",
        description:
          "The standard lockup ends for employees and institutions that invested before the IPO. Co-founders and holders of more than 0.5% stay locked up until day 365.",
        type: "downward",
      },
      {
        date: "2027-06-17",
        title: "Q2 index review counts the 180-day unlock",
        description:
          "Indexes count the 180-day unlock at the June 17 close, a day early because markets are closed June 18 for Juneteenth.",
        type: "upward",
      },
      {
        date: "2027-11-19",
        title: "365-day lockup ends for co-founders and major holders",
        description:
          "Co-founders and holders of more than 0.5% can sell, moving ANT toward a 100% Class A float.",
        type: "downward",
      },
      {
        date: "2027-12-17",
        title: "Q4 index review and earliest S&P 500 entry",
        description:
          "Indexes count the rest of the float. ANT will have traded for more than a year, so it can join the S&P 500 if it meets the profit rule.",
        type: "upward",
      },
    ],
    assumptions: [
      {
        title: "Share classes",
        body: "Anthropic has about 13.37B shares: 7.73B listed Class A, including the 147M extra allotment, and 5.64B unlisted, non-voting Class N. Options, RSUs and convertibles would bring that to about 17.62B. Control sits with a single Class F share (the founders' 50.1% vote) and a single Class T share (the Long-Term Benefit Trust's power to appoint board members). Indexes count only the 7.73B listed Class A shares.",
      },
      {
        title: "Delay before indexes react",
        body: "Indexes count unlocked shares at the next quarterly review. The December 15 unlock missed the late-November cutoff for the December 18 review, so it is counted on March 19, 2027, along with the January 5, January 19 and February 2 unlocks.",
      },
      {
        title: "Unlock schedule",
        body: "The December 15, January 5, January 19 and February 2 unlocks come from the prospectus (Form 424B4). The March unlock after earnings, and the exact Class A percentages at 180 and 365 days, are assumptions.",
      },
      {
        title: "Rest of the market",
        body: "The total value of every other company in each index is held constant while ANT's price and float change.",
      },
    ],
  },
};
