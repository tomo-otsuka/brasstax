import {
  getActualClose,
  getLatestActual,
  computeLedgerEntry,
  buildLots,
  aggregateLots,
} from "./ipoActuals";
import {
  IPO_CONFIGS,
  IPO_ORDER,
  INDEX_BENCHMARKS,
  generateTradingDates,
  calendarDaysBetween,
  INDEX_REVIEWS,
  floatPercentForDate,
  indexSharesForDate,
} from "./ipoConfigs";
import { indexWeightPct } from "../components/megaCapIpo/simulation";

describe("IPO_CONFIGS actuals datasets", () => {
  test("SPCX has 135 closes through Dec 23, 2026 and ipoPrice 135", () => {
    const { actuals } = IPO_CONFIGS.spcx;
    expect(actuals.ipoPrice).toBe(135);
    expect(actuals.asOf).toBe("2026-12-23");
    expect(Object.keys(actuals.closes)).toHaveLength(135);
    expect(getLatestActual(actuals.closes)).toEqual({
      date: "2026-12-23",
      close: 154.91,
    });
  });

  test("ANT has 24 closes through Dec 23, 2026, skips Thanksgiving, and ipoPrice 83", () => {
    const { actuals } = IPO_CONFIGS.ant;
    expect(actuals.ipoPrice).toBe(83);
    expect(actuals.asOf).toBe("2026-12-23");
    expect(Object.keys(actuals.closes)).toHaveLength(24);
    expect(getActualClose("2026-11-26", actuals.closes)).toBeNull();
    expect(getLatestActual(actuals.closes)).toEqual({
      date: "2026-12-23",
      close: 152.91,
    });
  });
});

describe("getActualClose", () => {
  const spcxCloses = IPO_CONFIGS.spcx.actuals.closes;

  test("returns the recorded close for a known date", () => {
    expect(getActualClose("2026-06-18", spcxCloses)).toBe(185.0);
    expect(getActualClose("2026-07-06", spcxCloses)).toBe(160.42);
  });

  test("returns null for a date with no recorded close", () => {
    expect(getActualClose("2026-06-19", spcxCloses)).toBeNull(); // Juneteenth holiday
    expect(getActualClose("2099-01-01", spcxCloses)).toBeNull();
  });

  test("returns null for a falsy date string", () => {
    expect(getActualClose(null, spcxCloses)).toBeNull();
    expect(getActualClose(undefined, spcxCloses)).toBeNull();
    expect(getActualClose("", spcxCloses)).toBeNull();
  });

  test("falls back to null when a closes map is explicitly empty", () => {
    expect(getActualClose("2026-06-18", {})).toBeNull();
  });
});

describe("getLatestActual", () => {
  test("returns null when the closes map is empty (no-actuals fallback)", () => {
    expect(getLatestActual({})).toBeNull();
    expect(getLatestActual(null)).toBeNull();
  });

  test("ignores closes after asOfDate", () => {
    const closes = { "2026-01-05": 100, "2026-01-10": 110 };
    expect(getLatestActual(closes, "2026-01-09")).toEqual({
      date: "2026-01-05",
      close: 100,
    });
    expect(getLatestActual(closes, "2026-01-01")).toBeNull();
  });

  test("picks the max date string out of an arbitrary map", () => {
    const closes = {
      "2026-01-05": 100,
      "2026-01-01": 90,
      "2026-01-10": 110,
    };
    expect(getLatestActual(closes)).toEqual({ date: "2026-01-10", close: 110 });
  });
});

describe("computeLedgerEntry", () => {
  test("computes implied shares, mark-to-market, and percent change for a gain", () => {
    const entry = computeLedgerEntry({
      buyPrice: 100,
      capitalDeployedB: 10,
      latestClose: 120,
    });
    expect(entry).not.toBeNull();
    expect(entry.impliedSharesB).toBeCloseTo(0.1);
    expect(entry.markToMarketB).toBeCloseTo(2);
    expect(entry.percentChange).toBeCloseTo(20);
  });

  test("computes a negative mark-to-market for a loss (SPCX QQQ lot)", () => {
    const spcxCloses = IPO_CONFIGS.spcx.actuals.closes;
    const buyPrice = getActualClose("2026-07-06", spcxCloses);
    const latestClose = getLatestActual(spcxCloses).close;
    const entry = computeLedgerEntry({
      buyPrice,
      capitalDeployedB: 5,
      latestClose,
    });
    expect(entry).not.toBeNull();
    expect(latestClose).toBeLessThan(buyPrice);
    expect(entry.markToMarketB).toBeLessThan(0);
    expect(entry.percentChange).toBeLessThan(0);
  });

  test("returns null when any required input is missing or invalid", () => {
    expect(
      computeLedgerEntry({
        buyPrice: null,
        capitalDeployedB: 5,
        latestClose: 100,
      }),
    ).toBeNull();
    expect(
      computeLedgerEntry({
        buyPrice: 100,
        capitalDeployedB: null,
        latestClose: 100,
      }),
    ).toBeNull();
    expect(
      computeLedgerEntry({
        buyPrice: 100,
        capitalDeployedB: 5,
        latestClose: null,
      }),
    ).toBeNull();
    expect(
      computeLedgerEntry({
        buyPrice: 0,
        capitalDeployedB: 5,
        latestClose: 100,
      }),
    ).toBeNull();
    expect(
      computeLedgerEntry({
        buyPrice: -10,
        capitalDeployedB: 5,
        latestClose: 100,
      }),
    ).toBeNull();
    expect(computeLedgerEntry({})).toBeNull();
  });
});

describe("buildLots", () => {
  const linearWeightPct = (price, floatPct) => floatPct / 10;
  const closes = {
    "2026-06-18": 200,
    "2026-08-21": 100,
  };

  test("creates an inclusion lot (weight from 0) plus an incremental lot per float change", () => {
    const lots = buildLots({
      events: [
        { date: "2026-06-18", sharesBeforeB: null, sharesAfterB: 5 },
        { date: "2026-08-21", sharesBeforeB: 5, sharesAfterB: 12 },
      ],
      aumB: 1000,
      weightPct: linearWeightPct,
      closes,
    });
    expect(lots).toHaveLength(2);
    expect(lots[0]).toEqual({
      date: "2026-06-18",
      buyPrice: 200,
      capitalDeployedB: 5,
    });
    expect(lots[1].date).toBe("2026-08-21");
    expect(lots[1].buyPrice).toBe(100);
    expect(lots[1].capitalDeployedB).toBeCloseTo(7);
  });

  test("skips events whose date has no recorded close", () => {
    const lots = buildLots({
      events: [
        { date: "2026-06-18", sharesBeforeB: null, sharesAfterB: 5 },
        { date: "2026-12-09", sharesBeforeB: 12, sharesAfterB: 100 },
      ],
      aumB: 1000,
      weightPct: linearWeightPct,
      closes,
    });
    expect(lots).toHaveLength(1);
    expect(lots[0].date).toBe("2026-06-18");
  });

  test("skips zero-delta events and returns no lots with an empty closes map", () => {
    const flat = buildLots({
      events: [{ date: "2026-06-18", sharesBeforeB: 5, sharesAfterB: 5 }],
      aumB: 1000,
      weightPct: linearWeightPct,
      closes,
    });
    expect(flat).toHaveLength(0);
    const none = buildLots({
      events: [{ date: "2026-06-18", sharesBeforeB: null, sharesAfterB: 5 }],
      aumB: 1000,
      weightPct: linearWeightPct,
      closes: {},
    });
    expect(none).toHaveLength(0);
  });
});

describe("aggregateLots", () => {
  const lots = [
    { date: "2026-06-18", buyPrice: 200, capitalDeployedB: 4 },
    { date: "2026-08-21", buyPrice: 100, capitalDeployedB: 6 },
  ];

  test("aggregates totals and share-weighted average buy price across lots", () => {
    const agg = aggregateLots(lots, 150);
    expect(agg).not.toBeNull();
    expect(agg.lots).toHaveLength(2);
    expect(agg.totalDeployedB).toBeCloseTo(10);
    expect(agg.avgBuyPrice).toBeCloseTo(125);
    expect(agg.totalMarkToMarketB).toBeCloseTo(2);
    expect(agg.percentChange).toBeCloseTo(20);
  });

  test("single-lot aggregate matches the lot's own ledger entry", () => {
    const agg = aggregateLots([lots[0]], 150);
    expect(agg.totalDeployedB).toBeCloseTo(4);
    expect(agg.avgBuyPrice).toBeCloseTo(200);
    expect(agg.totalMarkToMarketB).toBeCloseTo(0.02 * (150 - 200));
  });

  test("returns null with no lots or no latest close", () => {
    expect(aggregateLots([], 150)).toBeNull();
    expect(aggregateLots(null, 150)).toBeNull();
    expect(aggregateLots(lots, null)).toBeNull();
  });
});

describe("ipoConfigs date & float lag mechanics", () => {
  test("generateTradingDates skips weekends and US market holidays", () => {
    const spcxDates = generateTradingDates("2026-06-12", "2026-06-22");
    expect(spcxDates).not.toContain("2026-06-13"); // Saturday
    expect(spcxDates).not.toContain("2026-06-14"); // Sunday
    expect(spcxDates).not.toContain("2026-06-19"); // Juneteenth
    expect(spcxDates[4]).toBe("2026-06-18"); // 5th trading day

    const antDates = generateTradingDates("2026-11-19", "2026-11-30");
    expect(antDates).not.toContain("2026-11-26"); // Thanksgiving
    expect(antDates[4]).toBe("2026-11-25"); // 5th trading day
  });

  const bench = (id) => INDEX_BENCHMARKS.find((b) => b.id === id);
  const counted = (cfg, id, date, toggle = cfg.floatToggle.defaultValue) =>
    indexSharesForDate(cfg, bench(id), date, toggle);

  test("public float adds up the unlocks", () => {
    const { spcx, ant } = IPO_CONFIGS;
    expect(floatPercentForDate(spcx, "2026-06-12", false)).toBe(7.7);
    expect(floatPercentForDate(spcx, "2026-08-06", false)).toBe(18.8);
    expect(floatPercentForDate(spcx, "2026-12-09", false)).toBe(64.6);
    // The performance shares unlocked with the rest on December 9
    expect(floatPercentForDate(spcx, "2026-12-08", true)).toBeGreaterThan(
      floatPercentForDate(spcx, "2026-12-08", false),
    );
    expect(floatPercentForDate(spcx, "2026-12-09", true)).toBe(64.6);
    // Musk's 849M Class A shares never count
    expect(floatPercentForDate(spcx, spcx.endDate, false)).toBeLessThan(89.7);

    expect(floatPercentForDate(ant, "2026-11-19", true)).toBe(18.7);
    expect(floatPercentForDate(ant, "2026-11-19", false)).toBe(14.6);
    expect(floatPercentForDate(ant, "2027-11-18", true)).toBeLessThan(100);
    expect(floatPercentForDate(ant, "2027-11-19", true)).toBe(100);
  });

  test("indexes only count float that was tradable by their cutoff", () => {
    const { spcx, ant } = IPO_CONFIGS;
    // FTSE's July 31 cutoff came before the first SPCX unlock
    expect(counted(spcx, "vt", "2026-09-18")).toBeCloseTo(0.639);
    // Its October 30 cutoff leaves out the December 9 unlock
    expect(counted(spcx, "vt", "2026-12-18")).toBeCloseTo(4.533, 2);
    expect(counted(spcx, "vt", "2027-03-19")).toBeCloseTo(5.331, 2);
    // ANT's December 15 unlock missed every December cutoff
    ["vti", "vt"].forEach((id) =>
      expect(counted(ant, id, "2026-12-21")).toBeCloseTo(1.442),
    );
    expect(counted(ant, "qqq", "2026-12-21")).toBeCloseTo(3 * 1.442);
  });

  test("CRSP holds the IPO float until the first review 180 days on", () => {
    const { spcx, ant } = IPO_CONFIGS;
    expect(counted(spcx, "vti", "2026-12-17")).toBeCloseTo(0.639);
    expect(counted(spcx, "vti", "2026-12-18")).toBeCloseTo(5.331, 2);
    expect(counted(ant, "vti", "2027-06-16")).toBeCloseTo(1.442);
    expect(counted(ant, "vti", "2027-06-17")).toBeGreaterThan(5);
  });

  // Weights the real funds reported, to catch the model drifting from them.
  test.each([
    ["spcx", "vti", "2026-06-30", 0.14, 0.01], // Vanguard
    ["spcx", "vt", "2026-06-30", 0.08, 0.015], // Vanguard
    ["spcx", "qqq", "2026-09-18", 2.82, 0.1], // Bloomberg via Benzinga
    ["spcx", "qqq", "2026-11-09", 2.72, 0.1], // Koyfin
    ["spcx", "qqq", "2026-12-21", 3.48, 0.05], // Invesco QQQ holdings
    ["ant", "qqq", "2026-12-21", 2.8, 0.05], // Invesco QQQ holdings
  ])("%s weight in %s on %s is close to %f%%", (ticker, id, date, pct, tol) => {
    const cfg = IPO_CONFIGS[ticker];
    const weight = indexWeightPct({
      benchmark: bench(id),
      price: getActualClose(date, cfg.actuals.closes),
      indexSharesB: counted(cfg, id, date),
    });
    expect(Math.abs(weight - pct)).toBeLessThanOrEqual(tol);
  });

  test("calendarDaysBetween is immune to DST transitions", () => {
    expect(calendarDaysBetween("2026-11-19", "2027-03-19")).toBe(120);
    expect(calendarDaysBetween("2026-11-19", "2027-05-18")).toBe(180);
    expect(calendarDaysBetween("2026-06-12", "2026-12-09")).toBe(180);
  });

  test("all IPO_ORDER configs satisfy trading-day and inclusion invariants", () => {
    IPO_ORDER.forEach((id) => {
      const cfg = IPO_CONFIGS[id];
      const dates = generateTradingDates(cfg.ipoDate, cfg.endDate);
      const dateSet = new Set(dates);

      INDEX_REVIEWS.filter(
        ({ date }) => date >= cfg.ipoDate && date <= cfg.endDate,
      ).forEach(({ date, cutoff, ftseCutoff }) => {
        expect(dateSet.has(date)).toBe(true);
        expect(cutoff < date && ftseCutoff < cutoff).toBe(true);
      });
      const unlockDates = cfg.unlocks.map((unlock) => unlock.date);
      expect(unlockDates).toEqual([...unlockDates].sort());

      Object.keys(cfg.actuals.closes).forEach((closeDate) => {
        expect(dateSet.has(closeDate)).toBe(true);
      });

      INDEX_BENCHMARKS.forEach((benchmark) => {
        const inc = cfg.inclusions[benchmark.id];
        expect(dateSet.has(inc.executionDate)).toBe(true);
        expect(dateSet.has(inc.effectiveDate)).toBe(true);

        const firstIncluded = dates.find((d, idx) =>
          inc.isIncluded(d, idx + 1, calendarDaysBetween(cfg.ipoDate, d), true),
        );
        expect(firstIncluded).toBe(inc.effectiveDate);
      });
    });
  });
});
