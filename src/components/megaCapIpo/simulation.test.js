import { getActualClose, getLatestActual } from "../../data/ipoActuals";
import {
  INDEX_BENCHMARKS,
  IPO_CONFIGS,
  generateTradingDates,
  indexFloatPercentForDate,
} from "../../data/ipoConfigs";
import {
  buildInclusionLedgers,
  floatChangeEvents,
  indexWeightPct,
  simulateIndexWeights,
} from "./simulation";

const freeFloat = { weightingType: "freeFloat", marketCapB: 900 };
const qqq3x = { weightingType: "qqq3x", marketCapB: 900 };

describe("indexWeightPct", () => {
  test("free-float weight uses only the float cap", () => {
    // 10B shares * $10 * 10% float = $10B; 10 / (900 + 10) = 1.0989%
    expect(
      indexWeightPct({
        benchmark: freeFloat,
        listedSharesB: 10,
        price: 10,
        floatPct: 10,
      }),
    ).toBeCloseTo((10 / 910) * 100);
  });

  test("qqq3x weight counts 3x float, capped at listed market cap", () => {
    expect(
      indexWeightPct({
        benchmark: qqq3x,
        listedSharesB: 10,
        price: 10,
        floatPct: 10,
      }),
    ).toBeCloseTo((30 / 930) * 100);
    expect(
      indexWeightPct({
        benchmark: qqq3x,
        listedSharesB: 10,
        price: 10,
        floatPct: 50,
      }),
    ).toBeCloseTo((100 / 1000) * 100);
  });

  test("zero float has zero weight", () => {
    expect(
      indexWeightPct({
        benchmark: freeFloat,
        listedSharesB: 10,
        price: 10,
        floatPct: 0,
      }),
    ).toBe(0);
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

  test("float change events match indexFloatPercentForDate", () => {
    const ft = config.floatToggle.defaultValue;
    floatChangeEvents({ config, dates, floatToggleEnabled: ft }).forEach(
      (ev) => {
        expect(ev.floatAfterPct).not.toBe(ev.floatBeforePct);
        expect(ev.floatAfterPct).toBe(
          indexFloatPercentForDate(config, ev.date, ft),
        );
      },
    );
  });

  test("ledgers omit S&P 500 until profitability is met", () => {
    const latest = getLatestActual(config.actuals.closes);
    const args = {
      config,
      dates,
      floatToggleEnabled: config.floatToggle.defaultValue,
      latestClose: latest ? latest.close : null,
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
