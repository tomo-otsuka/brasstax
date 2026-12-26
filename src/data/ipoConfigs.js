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

// Quarterly index reviews. New float only counts if it was tradable by the
// provider's cutoff, which falls weeks before the review itself.
// - cutoff: last trading day of the month before (Nasdaq's rule, also used
//   here for S&P and CRSP).
// - ftseCutoff: FTSE Global Equity Index Series schedule. The 2027 dates
//   follow the 2026 pattern.
export const INDEX_REVIEWS = [
  { date: "2026-09-18", cutoff: "2026-08-31", ftseCutoff: "2026-07-31" },
  { date: "2026-12-18", cutoff: "2026-11-30", ftseCutoff: "2026-10-30" },
  { date: "2027-03-19", cutoff: "2027-02-26", ftseCutoff: "2027-01-29" },
  { date: "2027-06-17", cutoff: "2027-05-28", ftseCutoff: "2027-04-30" },
  { date: "2027-09-17", cutoff: "2027-08-31", ftseCutoff: "2027-07-30" },
  { date: "2027-12-17", cutoff: "2027-11-30", ftseCutoff: "2027-10-29" },
];

// CRSP keeps the IPO-day float until the first review at least this many
// calendar days after the IPO.
const CRSP_FLOAT_HOLD_DAYS = 180;

/** Listed shares (billions) that can trade on `dateStr`. */
export const tradableSharesB = (config, dateStr, floatToggleEnabled) => {
  const { sharesB, from, until } = config.floatToggle;
  const toggled =
    floatToggleEnabled && dateStr >= from && dateStr < until ? sharesB : 0;
  const unlocked = config.unlocks
    .filter((unlock) => unlock.date <= dateStr)
    .reduce((sum, unlock) => sum + unlock.sharesB, config.ipoFloatB);
  return Math.min(config.listedSharesB, unlocked + toggled);
};

/** Public float on `dateStr`, as a percent of listed shares (1 decimal). */
export const floatPercentForDate = (config, dateStr, floatToggleEnabled) =>
  Number(
    (
      (tradableSharesB(config, dateStr, floatToggleEnabled) /
        config.listedSharesB) *
      100
    ).toFixed(1),
  );

// The date whose float a benchmark is using on `dateStr`.
const floatAsOfDate = (config, benchmark, dateStr) => {
  let asOf = config.ipoDate;
  INDEX_REVIEWS.forEach((review) => {
    if (review.date > dateStr) return;
    if (benchmark.provider === "crsp") {
      const daysListed = calendarDaysBetween(config.ipoDate, review.date);
      if (daysListed < CRSP_FLOAT_HOLD_DAYS) return;
      asOf =
        calendarDaysBetween(config.ipoDate, review.cutoff) <
        CRSP_FLOAT_HOLD_DAYS
          ? review.date
          : review.cutoff;
      return;
    }
    const cutoff =
      benchmark.provider === "ftse" ? review.ftseCutoff : review.cutoff;
    if (cutoff > asOf) asOf = cutoff;
  });
  return asOf;
};

/**
 * Shares (billions) a benchmark counts on `dateStr`: the float as of its
 * latest review, or 3x that (up to all listed shares) for the Nasdaq-100.
 * Where a fund's reported holdings show what the index really counted,
 * `config.observedIndexShares` takes over.
 */
export const indexSharesForDate = (
  config,
  benchmark,
  dateStr,
  floatToggleEnabled,
) => {
  const observed = (config.observedIndexShares?.[benchmark.id] ?? [])
    .filter((entry) => entry.date <= dateStr)
    .pop();
  if (observed) {
    return floatToggleEnabled && observed.toggledSharesB
      ? observed.toggledSharesB
      : observed.sharesB;
  }
  const floatB = tradableSharesB(
    config,
    floatAsOfDate(config, benchmark, dateStr),
    floatToggleEnabled,
  );
  return benchmark.weightingType === "qqq3x"
    ? Math.min(config.listedSharesB, 3 * floatB)
    : floatB;
};

// Shared benchmark constants in display order. `marketCapB` is the value of
// everything else in the index, checked against fund holdings and index totals
// from December 2026.
export const INDEX_BENCHMARKS = [
  {
    id: "vti",
    provider: "crsp",
    name: "US total market",
    shortLabel: "US total market weight",
    chartLabel: "US total market (%)",
    aumB: 3000, // $3.0 Trillion AUM (CRSP US Total Market)
    marketCapB: 76000, // $76 Trillion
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
    provider: "ftse",
    name: "Global stock market",
    shortLabel: "Global stock market weight",
    chartLabel: "Global stock market (%)",
    aumB: 2400, // $2.4 Trillion AUM (FTSE Global All Cap)
    marketCapB: 121000, // $121 Trillion (US is about 63% of VT)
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
    provider: "nasdaq",
    name: "Nasdaq-100",
    shortLabel: "Nasdaq-100 weight",
    chartLabel: "Nasdaq-100 (%)",
    aumB: 800, // $800 Billion AUM (Nasdaq-100)
    // QQQ's assets divided by the share of Costco and Cisco it owns: the
    // index's value after Nasdaq trims its largest companies.
    marketCapB: 22200,
    maxWeightPct: 4.4, // Nasdaq's limit outside the five largest
    exampleFunds: "QQQ, QQQM",
    colorKey: "purple",
    cardBorderColor: "rgba(212, 175, 87, 0.35)",
    cardGradient:
      "linear-gradient(135deg, rgba(212, 175, 87, 0.08) 0%, rgba(212, 175, 87, 0.02) 100%)",
    weightingType: "qqq3x",
    weightingRule:
      "By full market value once at least 33.33% of shares are publicly traded. Below that, the weight is capped at 3x the value of the public float. Nasdaq also trims its largest companies.",
  },
  {
    id: "sp500",
    provider: "sp",
    name: "S&P 500",
    shortLabel: "S&P 500 weight",
    chartLabel: "S&P 500 (%)",
    aumB: 16000, // $16.0 Trillion AUM (S&P 500)
    marketCapB: 67000, // $67 Trillion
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
  asOf: "2026-12-24",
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
    "2026-12-23": 154.91,
    "2026-12-24": 155.15,
  },
};

// Anthropic recorded daily closes (source: Investing.com / Yahoo Finance
// daily history from Nov 19, 2026 debut through Dec 24, 2026).
const ANT_ACTUALS = {
  ipoPrice: 83,
  isSample: false,
  asOf: "2026-12-24",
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
    "2026-12-23": 152.91,
    "2026-12-24": 157.05,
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
    impliedSharesB: 13.58, // 10-Q cover, Oct 15, 2026
    listedSharesB: 8.247, // Class A on the same cover
    ipoFloatB: 0.639, // 555.6M IPO shares + 83.3M extra allotment
    listedSharesNote:
      "Percent of the 8.25B listed Class A shares. Leaves out 5.33B unlisted Class B shares.",
    // Prospectus maximums, on the first day the shares could trade.
    unlocks: [
      { date: "2026-08-06", sharesB: 0.9115 },
      { date: "2026-08-21", sharesB: 0.319 },
      { date: "2026-09-10", sharesB: 0.3781 }, // 319.0M + 59.1M affiliates
      { date: "2026-09-25", sharesB: 0.3284 },
      { date: "2026-10-10", sharesB: 0.3284 },
      { date: "2026-10-22", sharesB: 1.3 }, // after Q3 earnings
      { date: "2026-10-25", sharesB: 0.3284 },
      { date: "2026-12-09", sharesB: 0.7976 },
      // Extended lockup, about 1.76B shares held by large holders
      { date: "2027-02-04", sharesB: 0.3519 }, // after Q4 earnings (assumed)
      { date: "2027-03-18", sharesB: 0.176 },
      { date: "2027-05-06", sharesB: 0.3519 }, // after Q1 earnings (assumed)
      { date: "2027-05-17", sharesB: 0.176 },
      { date: "2027-06-14", sharesB: 0.3519 },
    ],
    // Shares the Nasdaq-100 counted after each review. September: scaled from
    // SPCX's weight going from 1.28% to 2.82%. December: QQQ held 109.3M shares
    // on Dec 21, and owns about 2.08% of each company Nasdaq doesn't trim.
    observedIndexShares: {
      qqq: [
        { date: "2026-09-18", sharesB: 4.29, toggledSharesB: 5.66 },
        { date: "2026-12-18", sharesB: 5.26 },
      ],
    },
    floatToggle: {
      paramKey: "bonus",
      sharesB: 0.4558,
      from: "2026-08-06",
      until: "2026-12-09", // the 180-day unlock included these shares
      label: "Add the Q2 performance unlock (455.8M shares)",
      tooltipTitle: "Q2 performance unlock",
      tooltipBody:
        "Another 455.8M shares (10% of those in the 180-day lockup) would have unlocked if SPCX had closed at or above $175.50 (30% above the $135 IPO price) on at least 5 of the 10 trading days ending on the Q2 earnings date. That didn't happen. Turn this on to see what would have changed.",
      defaultValue: false,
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
          "Fast-tracked after the close of the 5th trading day. Because its float started so low (about 5% of the company), it must be more than 10x the regional size cutoff, and public voting rights must be expected to pass 5% within 12 months as lockups end.",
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
          "Needs at least 1 year of trading and must meet the S&P 500 profit rule: positive earnings in the latest quarter and in total over the latest four. SpaceX earned $4.4B in the third quarter of 2026 but lost $413M over the first nine months. Funds would buy at the June 17 close, and it would join at the June 21 open. Markets are closed June 18 for Juneteenth.",
      },
    },
    actuals: SPCX_ACTUALS,
    events: [
      {
        date: "2026-06-12",
        title: "SPCX IPO",
        description:
          "SpaceX sold 639M shares at $135, including the underwriters' extra allotment. That is about 5% of the company, or 7.7% of the listed Class A shares.",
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
          "911.5M shares unlocked 2 days after Q2 earnings, raising the float from about 7.7% to 18.8%. The stock rose that day. Index funds didn't buy yet, because they wait for a quarterly review.",
        type: "downward",
      },
      {
        date: "2026-08-21",
        title: "70-day lockup ends",
        description:
          "The first scheduled unlock: up to 319M shares, or about 4 percentage points of float.",
        type: "downward",
      },
      {
        date: "2026-09-10",
        title: "90-day lockup ends",
        description:
          "The second scheduled unlock: up to 319M shares, plus 59M held by insiders and affiliates.",
        type: "downward",
      },
      {
        date: "2026-09-18",
        title: "Nasdaq-100 counts more of the float",
        description:
          "SPCX's Nasdaq-100 weight went from 1.28% to 2.82%, so funds tracking it had to buy at this close. 335.7M shares traded, about 4x the daily average around then. The total and global market indexes didn't count new float yet: CRSP waits 180 days after an IPO, and FTSE's cutoff for this review was July 31, before the first unlock.",
        type: "upward",
      },
      {
        date: "2026-09-25",
        title: "105-day lockup ends",
        description:
          "The third scheduled unlock: up to 328.4M shares, or about 4 percentage points of float.",
        type: "downward",
      },
      {
        date: "2026-10-10",
        title: "120-day lockup ends",
        description:
          "The fourth scheduled unlock: up to 328.4M shares, or about 4 percentage points of float.",
        type: "downward",
      },
      {
        date: "2026-10-22",
        title: "Unlock after Q3 earnings",
        description:
          "The largest unlock so far: up to 1.3B shares, or about 16 percentage points of float, 2 days after Q3 earnings.",
        type: "downward",
      },
      {
        date: "2026-10-25",
        title: "135-day lockup ends",
        description:
          "The fifth scheduled unlock: up to 328.4M shares, or about 4 percentage points of float.",
        type: "downward",
      },
      {
        date: "2026-12-09",
        title: "180-day lockup ends",
        description:
          "About 797.6M Class A shares unlocked after the December 8 close, including the Q2 performance shares that hadn't unlocked earlier. That took the float to about 65%. Large holders with about 1.76B shares have a longer lockup, and Elon Musk's roughly 6.4B shares stay locked up until June 12, 2027.",
        type: "downward",
      },
      {
        date: "2026-12-18",
        title: "Q4 index review counts more of the float",
        description:
          "CRSP counted every unlock so far, its first update since the IPO. FTSE counted unlocks through its October 30 cutoff. The Nasdaq-100 raised SPCX's weight to about 3.5%, less than its full size because Nasdaq trims its largest companies. SPCX closed at $154.00 with 383.9M shares traded, about 3.5x its recent daily volume.",
        type: "upward",
      },
      {
        date: "2027-02-04",
        title: "Unlock after Q4 earnings (assumed date)",
        description:
          "The first release from the longer lockup for large holders: up to 351.9M shares.",
        type: "downward",
      },
      {
        date: "2027-03-18",
        title: "Second release for large holders",
        description:
          "Up to 176M more shares can be sold. That is after the cutoff for the March 19 index review, so most indexes would count them in June.",
        type: "downward",
      },
      {
        date: "2027-03-19",
        title: "Q1 index review",
        description:
          "CRSP would count the unlock after Q4 earnings. FTSE would count the December 9 unlock, which missed its last cutoff.",
        type: "upward",
      },
      {
        date: "2027-05-06",
        title: "Unlock after Q1 earnings (assumed date)",
        description: "Up to 351.9M more shares from large holders.",
        type: "downward",
      },
      {
        date: "2027-05-17",
        title: "Fourth release for large holders",
        description: "Up to 176M more shares can be sold.",
        type: "downward",
      },
      {
        date: "2027-06-14",
        title: "366-day lockup ends for Elon Musk",
        description:
          "Musk's roughly 6.4B shares can be sold, along with up to 351.9M from large holders. This page leaves Musk's shares out of the float even then, because indexes usually don't count big insider stakes.",
        type: "downward",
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
        title: "Float",
        body: "The float adds up the most shares that could be sold after each unlock, from the prospectus. It leaves out Elon Musk's 849M Class A shares. Indexes can leave out other large holders too, so what they count may be lower.",
      },
      {
        title: "Earnings dates",
        body: "Unlocks through December 2026 use actual dates. The ones after Q4 2026 and Q1 2027 earnings use assumed dates and would move with them.",
      },
      {
        title: "Delay before indexes react",
        body: "Indexes count new shares at quarterly reviews, usually the third Friday of March, June, September and December, and only shares that were tradable by an earlier cutoff. CRSP also waits until 180 days after the IPO, then spreads the change over five days. This page puts it all on the review date.",
      },
      {
        title: "Nasdaq-100 weight",
        body: "The September and December 2026 weights are set from SPCX's reported weight and QQQ's holdings, because Nasdaq trims its largest companies in ways a simple formula can't match. Later dates keep the same number of shares.",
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
    impliedSharesB: 13.37, // Class A + Class N, incl. 0.147B exercised greenshoe
    listedSharesB: 7.73, // 7.583B base Class A + 0.147B exercised greenshoe
    ipoFloatB: 1.127, // incl. 147M greenshoe
    listedSharesNote:
      "Percent of the 7.73B listed Class A shares. Leaves out 5.64B unlisted Class N shares.",
    // Class A maximums from the prospectus. Releases tied to earnings (March
    // 2027 on) are scaled to 65% so the total matches the listed shares, since
    // the maximums include shares that don't exist as Class A yet. Assumes
    // results on March 5, May 14 and August 5, 2027.
    unlocks: [
      { date: "2026-12-15", sharesB: 0.174 },
      { date: "2027-01-05", sharesB: 0.174 },
      { date: "2027-01-19", sharesB: 0.203 },
      { date: "2027-02-02", sharesB: 0.203 },
      { date: "2027-03-09", sharesB: 0.981 },
      { date: "2027-03-18", sharesB: 0.1799 },
      { date: "2027-04-01", sharesB: 0.1799 },
      { date: "2027-04-15", sharesB: 0.1799 },
      { date: "2027-04-29", sharesB: 0.1799 },
      { date: "2027-05-13", sharesB: 0.1799 },
      { date: "2027-05-18", sharesB: 2.0808 }, // plus the day-one shares
      { date: "2027-06-17", sharesB: 0.0896 },
      { date: "2027-07-01", sharesB: 0.0896 },
      { date: "2027-07-15", sharesB: 0.0896 },
      { date: "2027-07-29", sharesB: 0.0896 },
      { date: "2027-08-09", sharesB: 0.1118 },
      { date: "2027-09-01", sharesB: 0.1007 },
      { date: "2027-09-15", sharesB: 0.1007 },
      { date: "2027-09-29", sharesB: 0.1007 },
      { date: "2027-10-13", sharesB: 0.1007 },
      { date: "2027-10-27", sharesB: 0.1007 },
      { date: "2027-11-19", sharesB: 7.73 }, // everything left (capped)
    ],
    floatToggle: {
      paramKey: "earlyUnlock",
      sharesB: 0.315,
      from: "2026-11-19",
      until: "2027-05-18",
      label: "Count the day-one employee unlock (up to 315M shares)",
      tooltipTitle: "Day-one employee unlock",
      tooltipBody:
        "Anthropic's S-1 let employees, officers and directors other than the founders sell up to 10% of their locked-up shares from the first trading day. That is up to about 315M shares, or 4.1% of listed Class A. It's on because QQQ's holdings show the Nasdaq-100 counted them. Turn it off to leave them out until the 180-day lockup ends.",
      defaultValue: true,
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
          "Up to 303M shares held by early investors unlocked (about 174M Class A and 129M Class N). That was too late for the December 18 review, so no index counts them until March 2027 at the earliest.",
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
          "Up to 353M more shares can be sold (about 203M Class A and 150M Class N).",
        type: "downward",
      },
      {
        date: "2027-03-09",
        title: "Unlock after full-year earnings (assumed date)",
        description:
          "Up to 1.5B Class A shares can be sold after full-year 2026 results. Five more releases of up to 275M each follow through mid-May.",
        type: "downward",
      },
      {
        date: "2027-03-19",
        title: "Q1 index review counts the new float",
        description:
          "The Nasdaq-100 counts unlocks through its February 26 cutoff, and FTSE through January 29. The March 9 unlock misses both. CRSP doesn't count any new float until June, because it waits 180 days after an IPO.",
        type: "upward",
      },
      {
        date: "2027-05-18",
        title: "180-day lockup ends",
        description:
          "Up to 2.7B Class A shares can be sold, on this date or after Q1 earnings if those come first. Smaller releases follow Q1 and Q2 earnings. Co-founders and holders of more than 0.5% stay locked up until day 365.",
        type: "downward",
      },
      {
        date: "2027-06-17",
        title: "Q2 index review counts the big unlocks",
        description:
          "CRSP counts new float for the first time, and the Nasdaq-100 counts the 180-day unlock. FTSE's April 30 cutoff comes before that one, so it waits until September. Funds buy at the June 17 close, a day early because markets are closed June 18 for Juneteenth.",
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
          "CRSP counts the last unlock. FTSE's October 29 cutoff comes before it. ANT will have traded for more than a year, so it can join the S&P 500 if it meets the profit rule.",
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
        body: "Indexes count new shares at quarterly reviews, and only shares that were tradable by an earlier cutoff: the end of the month before for the Nasdaq-100, and about seven weeks before for FTSE. CRSP waits until 180 days after the IPO, then spreads the change over five days. This page puts it all on the review date. FTSE's 2027 cutoffs are assumed from its 2026 schedule.",
      },
      {
        title: "Unlock schedule",
        body: "The December 15, January 5, January 19 and February 2 unlocks come from the prospectus (Form 424B4). Later ones depend on earnings dates, which are assumed. Their published maximums add up to more than the listed Class A shares, so this page scales them down to about 65%.",
      },
      {
        title: "Nasdaq-100 limits",
        body: "Nasdaq trims its largest companies. This page caps ANT's weight at 4.4%, but Nasdaq could trim it further.",
      },
      {
        title: "Rest of the market",
        body: "The total value of every other company in each index is held constant while ANT's price and float change.",
      },
    ],
  },
};
