import { getActualClose, getLatestActual } from "../../data/ipoActuals";
import {
  INDEX_BENCHMARKS,
  INDEX_REVIEWS,
  IPO_CONFIGS,
  generateTradingDates,
} from "../../data/ipoConfigs";
import {
  buildInclusionLedgers,
  indexShareChanges,
  indexWeightPct,
  simulateIndexWeights,
} from "./simulation";

describe("indexWeightPct", () => {
  const benchmark = { marketCapB: 900 };

  test("is the counted value over the whole index", () => {
    // 10B shares * $10 = $100B; 100 / (900 + 100) = 10%
    expect(
      indexWeightPct({ benchmark, price: 10, indexSharesB: 10 }),
    ).toBeCloseTo(10);
    expect(indexWeightPct({ benchmark, price: 10, indexSharesB: 0 })).toBe(0);
  });

  test("stops at the benchmark's weight limit", () => {
    expect(
      indexWeightPct({
        benchmark: { ...benchmark, maxWeightPct: 4.4 },
        price: 10,
        indexSharesB: 10,
      }),
    ).toBe(4.4);
  });
});

describe.each(Object.values(IPO_CONFIGS))("$ticker simulation", (config) => {
  const dates = generateTradingDates(config.ipoDate, config.endDate);
  const run = (overrides) =>
    simulateIndexWeights({
      config,
      dates,
      price: 100,
      floatToggleEnabled: config.floatToggle.defaultValue,
      sp500ProfitabilityMet: false,
      ...overrides,
    });

  test("returns one value per trading day for every series", () => {
    const r = run();
    expect(r.dates).toBe(dates);
    expect(r.floatValues).toHaveLength(dates.length);
    expect(r.actualPrices).toHaveLength(dates.length);
    INDEX_BENCHMARKS.forEach((b) => {
      expect(r.weightsByBenchmark[b.id]).toHaveLength(dates.length);
    });
  });

  test("records actual closes and uses them over the hypothetical price", () => {
    const low = run({ price: 1 });
    const high = run({ price: 10000 });
    expect(low.actualPrices).toEqual(
      dates.map((d) => getActualClose(d, config.actuals.closes)),
    );
    const actualDays = dates
      .map((_, i) => i)
      .filter((i) => low.actualPrices[i] !== null);
    INDEX_BENCHMARKS.forEach((b) => {
      const pick = (r) => actualDays.map((i) => r.weightsByBenchmark[b.id][i]);
      expect(pick(low)).toEqual(pick(high));
    });
  });

  test("S&P 500 weight stays zero until profitability is met", () => {
    expect(run().weightsByBenchmark.sp500.every((w) => w === 0)).toBe(true);
  });

  test("weights are non-negative and below 100%", () => {
    const r = run({ sp500ProfitabilityMet: true });
    INDEX_BENCHMARKS.forEach((b) => {
      r.weightsByBenchmark[b.id].forEach((w) => {
        expect(w).toBeGreaterThanOrEqual(0);
        expect(w).toBeLessThan(100);
      });
    });
  });

  test("index share changes only happen on review dates", () => {
    const reviewDates = INDEX_REVIEWS.map((review) => review.date);
    INDEX_BENCHMARKS.forEach((benchmark) => {
      indexShareChanges({
        config,
        benchmark,
        dates,
        floatToggleEnabled: config.floatToggle.defaultValue,
      }).forEach((ev) => {
        expect(reviewDates).toContain(ev.date);
        expect(ev.sharesAfterB).toBeGreaterThan(ev.sharesBeforeB);
      });
    });
  });

  test("ledgers leave out purchases after asOfDate", () => {
    const at = (asOfDate) =>
      buildInclusionLedgers({
        config,
        dates,
        floatToggleEnabled: config.floatToggle.defaultValue,
        sp500ProfitabilityMet: false,
        latestClose: 100,
        asOfDate,
      });
    expect(Object.values(at(config.ipoDate)).every((l) => l === null)).toBe(
      true,
    );
    const joined = config.inclusions.vti.executionDate;
    expect(at(joined).vti.lots.map((lot) => lot.date)).toEqual([joined]);
  });

  test("ledgers omit S&P 500 until profitability is met", () => {
    const latest = getLatestActual(config.actuals.closes);
    const args = {
      config,
      dates,
      floatToggleEnabled: config.floatToggle.defaultValue,
      latestClose: latest ? latest.close : null,
      asOfDate: config.endDate,
    };
    expect(
      buildInclusionLedgers({ ...args, sp500ProfitabilityMet: false }).sp500,
    ).toBeNull();
    const ledgers = buildInclusionLedgers({
      ...args,
      sp500ProfitabilityMet: true,
    });
    const present = INDEX_BENCHMARKS.map((b) => ledgers[b.id]).filter(Boolean);
    present.forEach((ledger) => {
      expect(ledger.totalDeployedB).toBeGreaterThan(0);
      expect(ledger.latestClose).toBe(args.latestClose);
    });
  });
});
