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
  indexFloatPercentForDate,
} from "./ipoConfigs";

describe("IPO_CONFIGS actuals datasets", () => {
  test("SPCX has 134 closes through Dec 22, 2026 and ipoPrice 135", () => {
    const { actuals } = IPO_CONFIGS.spcx;
    expect(actuals.ipoPrice).toBe(135);
    expect(actuals.asOf).toBe("2026-12-22");
    expect(Object.keys(actuals.closes)).toHaveLength(134);
    expect(getLatestActual(actuals.closes)).toEqual({
      date: "2026-12-22",
      close: 150.35,
    });
  });

  test("ANT has 23 closes through Dec 22, 2026, skips Thanksgiving, and ipoPrice 83", () => {
    const { actuals } = IPO_CONFIGS.ant;
    expect(actuals.ipoPrice).toBe(83);
    expect(actuals.asOf).toBe("2026-12-22");
    expect(Object.keys(actuals.closes)).toHaveLength(23);
    expect(getActualClose("2026-11-26", actuals.closes)).toBeNull();
    expect(getLatestActual(actuals.closes)).toEqual({
      date: "2026-12-22",
      close: 137.85,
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
        { date: "2026-06-18", floatBeforePct: null, floatAfterPct: 5 },
        { date: "2026-08-21", floatBeforePct: 5, floatAfterPct: 12 },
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
        { date: "2026-06-18", floatBeforePct: null, floatAfterPct: 5 },
        { date: "2026-12-09", floatBeforePct: 12, floatAfterPct: 100 },
      ],
      aumB: 1000,
      weightPct: linearWeightPct,
      closes,
    });
    expect(lots).toHaveLength(1);
    expect(lots[0].date).toBe("2026-06-18");
  });

  test("uses a disclosedLot override for the matching inclusion event", () => {
    const lots = buildLots({
      events: [
        { date: "2026-06-18", floatBeforePct: null, floatAfterPct: 5 },
        { date: "2026-08-21", floatBeforePct: 5, floatAfterPct: 12 },
      ],
      aumB: 1000,
      weightPct: linearWeightPct,
      closes,
      disclosedLot: { date: "2026-06-18", buyPrice: 185, sharesB: 0.02 },
    });
    expect(lots).toHaveLength(2);
    expect(lots[0]).toEqual({
      date: "2026-06-18",
      buyPrice: 185,
      capitalDeployedB: 0.02 * 185,
      source: "disclosed",
    });
    expect(lots[1].date).toBe("2026-08-21");
    expect(lots[1].source).toBeUndefined();
  });

  test("ignores a disclosedLot whose date doesn't match the inclusion event", () => {
    const lots = buildLots({
      events: [{ date: "2026-06-18", floatBeforePct: null, floatAfterPct: 5 }],
      aumB: 1000,
      weightPct: linearWeightPct,
      closes,
      disclosedLot: { date: "2026-07-06", buyPrice: 160, sharesB: 0.03 },
    });
    expect(lots).toHaveLength(1);
    expect(lots[0]).toEqual({
      date: "2026-06-18",
      buyPrice: 200,
      capitalDeployedB: 5,
    });
  });

  test("skips zero-delta events and returns no lots with an empty closes map", () => {
    const flat = buildLots({
      events: [{ date: "2026-06-18", floatBeforePct: 5, floatAfterPct: 5 }],
      aumB: 1000,
      weightPct: linearWeightPct,
      closes,
    });
    expect(flat).toHaveLength(0);
    const none = buildLots({
      events: [{ date: "2026-06-18", floatBeforePct: null, floatAfterPct: 5 }],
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

  test("indexFloatPercentForDate lags lockup unlocks until the next quarterly review", () => {
    const spcx = IPO_CONFIGS.spcx;
    // Aug 6 unlock does not affect index float until Sep 18 review
    expect(indexFloatPercentForDate(spcx, "2026-08-06", false)).toBe(5.0);
    expect(indexFloatPercentForDate(spcx, "2026-09-17", false)).toBe(5.0);
    expect(indexFloatPercentForDate(spcx, "2026-09-18", false)).toBe(25.8);

    const ant = IPO_CONFIGS.ant;
    // Dec 15 staggered unlock misses the Dec 18 reconstitution and lands on Mar 19, 2027
    expect(indexFloatPercentForDate(ant, "2026-12-15", false)).toBe(14.6);
    expect(indexFloatPercentForDate(ant, "2027-03-18", false)).toBe(14.6);
    expect(indexFloatPercentForDate(ant, "2027-03-19", false)).toBe(31.3);
  });

  test("ANT VTI lot books on 2026-11-25 at $82.79 with positive MTM; VT/QQQ book Dec 18 at $155.07", () => {
    const ant = IPO_CONFIGS.ant;
    const vtiBench = INDEX_BENCHMARKS.find((b) => b.id === "vti");
    const vtBench = INDEX_BENCHMARKS.find((b) => b.id === "vt");
    const qqqBench = INDEX_BENCHMARKS.find((b) => b.id === "qqq");
    const latest = getLatestActual(ant.actuals.closes);

    const vtiWeightPct = (p, floatPct) => {
      const floatCapB = p * ant.listedSharesB * (floatPct / 100);
      return (floatCapB / (vtiBench.marketCapB + floatCapB)) * 100;
    };

    const vtiAgg = aggregateLots(
      buildLots({
        events: [
          {
            date: ant.inclusions.vti.executionDate,
            floatBeforePct: null,
            floatAfterPct: indexFloatPercentForDate(
              ant,
              ant.inclusions.vti.executionDate,
              false,
            ),
          },
        ],
        aumB: vtiBench.aumB,
        weightPct: vtiWeightPct,
        closes: ant.actuals.closes,
      }),
      latest.close,
    );

    expect(vtiAgg).not.toBeNull();
    expect(vtiAgg.lots).toHaveLength(1);
    expect(vtiAgg.lots[0].buyPrice).toBe(82.79);
    expect(vtiAgg.totalMarkToMarketB).toBeGreaterThan(0);

    // VT and QQQ executed at the Dec 18 close, buying at the $155.07 record
    const vtLots = buildLots({
      events: [
        {
          date: ant.inclusions.vt.executionDate,
          floatBeforePct: null,
          floatAfterPct: 14.6,
        },
      ],
      aumB: vtBench.aumB,
      weightPct: vtiWeightPct,
      closes: ant.actuals.closes,
    });
    const qqqLots = buildLots({
      events: [
        {
          date: ant.inclusions.qqq.executionDate,
          floatBeforePct: null,
          floatAfterPct: 14.6,
        },
      ],
      aumB: qqqBench.aumB,
      weightPct: vtiWeightPct,
      closes: ant.actuals.closes,
    });
    expect(vtLots).toHaveLength(1);
    expect(qqqLots).toHaveLength(1);
    expect(vtLots[0].date).toBe("2026-12-18");
    expect(vtLots[0].buyPrice).toBe(155.07);
    expect(qqqLots[0].buyPrice).toBe(155.07);
    // Latest close (137.85) is below the Dec 18 buy, so these lots are underwater
    expect(
      aggregateLots(qqqLots, latest.close).totalMarkToMarketB,
    ).toBeLessThan(0);
  });

  test("calendarDaysBetween is immune to DST transitions", () => {
    expect(calendarDaysBetween("2026-11-19", "2027-03-19")).toBe(120);
    expect(calendarDaysBetween("2026-11-19", "2027-05-18")).toBe(180);
    expect(calendarDaysBetween("2026-06-12", "2026-12-09")).toBe(180);
    // ANT 180-day lockup fires on May 18, 2027, not May 19
    expect(
      IPO_CONFIGS.ant.floatPercentForDay(
        calendarDaysBetween("2026-11-19", "2027-05-18"),
        false,
      ),
    ).toBe(65.0);
  });

  test("all IPO_ORDER configs satisfy trading-day and inclusion invariants", () => {
    IPO_ORDER.forEach((id) => {
      const cfg = IPO_CONFIGS[id];
      const dates = generateTradingDates(cfg.ipoDate, cfg.endDate);
      const dateSet = new Set(dates);

      cfg.indexReviewDates.forEach((reviewDate) => {
        expect(dateSet.has(reviewDate)).toBe(true);
      });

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
