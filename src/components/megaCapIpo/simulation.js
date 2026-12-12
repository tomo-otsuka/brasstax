import {
  aggregateLots,
  buildLots,
  getActualClose,
} from "../../data/ipoActuals";
import {
  INDEX_BENCHMARKS,
  calendarDaysBetween,
  indexFloatPercentForDate,
} from "../../data/ipoConfigs";

/**
 * Index weight (percent) of the IPO in `benchmark` at share price `price`
 * when `floatPct` percent of listed shares count toward the index.
 * "qqq3x" benchmarks cap the effective cap at 3x float, up to the full
 * listed market cap.
 */
export function indexWeightPct({ benchmark, listedSharesB, price, floatPct }) {
  const listedCapB = price * listedSharesB;
  const floatCapB = listedCapB * (floatPct / 100);
  const effectiveCapB =
    benchmark.weightingType === "qqq3x"
      ? Math.min(listedCapB, 3 * floatCapB)
      : floatCapB;
  return (effectiveCapB / (benchmark.marketCapB + effectiveCapB)) * 100;
}

/**
 * Day-by-day float, actual closes and index weights for each benchmark.
 * Days with an actual close use it; later days use the hypothetical `price`.
 */
export function simulateIndexWeights({
  config,
  dates,
  price,
  floatToggleEnabled,
  sp500ProfitabilityMet,
}) {
  const floatValues = [];
  const actualPrices = [];
  const weightsByBenchmark = Object.fromEntries(
    INDEX_BENCHMARKS.map((b) => [b.id, []]),
  );

  dates.forEach((dateStr, index) => {
    const tradingDaysSinceIpo = index + 1;
    const calendarDays = calendarDaysBetween(config.ipoDate, dateStr);

    const actualClose = getActualClose(dateStr, config.actuals.closes);
    actualPrices.push(actualClose);
    const priceForDate = actualClose !== null ? actualClose : price;

    floatValues.push(
      config.floatPercentForDay(calendarDays, floatToggleEnabled),
    );
    const indexFloat = indexFloatPercentForDate(
      config,
      dateStr,
      floatToggleEnabled,
    );

    INDEX_BENCHMARKS.forEach((benchmark) => {
      const included = config.inclusions[benchmark.id].isIncluded(
        dateStr,
        tradingDaysSinceIpo,
        calendarDays,
        sp500ProfitabilityMet,
      );
      weightsByBenchmark[benchmark.id].push(
        included
          ? indexWeightPct({
              benchmark,
              listedSharesB: config.listedSharesB,
              price: priceForDate,
              floatPct: indexFloat,
            })
          : 0,
      );
    });
  });

  return { dates, floatValues, weightsByBenchmark, actualPrices };
}

/** Trading days on which the index float percentage changes. */
export function floatChangeEvents({ config, dates, floatToggleEnabled }) {
  const events = [];
  for (let i = 1; i < dates.length; i++) {
    const floatBeforePct = indexFloatPercentForDate(
      config,
      dates[i - 1],
      floatToggleEnabled,
    );
    const floatAfterPct = indexFloatPercentForDate(
      config,
      dates[i],
      floatToggleEnabled,
    );
    if (floatAfterPct !== floatBeforePct) {
      events.push({ date: dates[i], floatBeforePct, floatAfterPct });
    }
  }
  return events;
}

/**
 * Per-benchmark ledger of the shares each index fund buys at inclusion and at
 * later float changes, marked to `latestClose`. S&P 500 is null until the
 * profitability requirement is met.
 */
export function buildInclusionLedgers({
  config,
  dates,
  floatToggleEnabled,
  sp500ProfitabilityMet,
  latestClose,
}) {
  const changes = floatChangeEvents({ config, dates, floatToggleEnabled });
  const result = {};
  INDEX_BENCHMARKS.forEach((benchmark) => {
    if (benchmark.id === "sp500" && !sp500ProfitabilityMet) {
      result[benchmark.id] = null;
      return;
    }
    const inc = config.inclusions[benchmark.id];
    result[benchmark.id] = aggregateLots(
      buildLots({
        events: [
          {
            date: inc.executionDate,
            floatBeforePct: null,
            floatAfterPct: indexFloatPercentForDate(
              config,
              inc.executionDate,
              floatToggleEnabled,
            ),
          },
          ...changes.filter((ev) => ev.date > inc.effectiveDate),
        ],
        aumB: benchmark.aumB,
        weightPct: (p, floatPct) =>
          indexWeightPct({
            benchmark,
            listedSharesB: config.listedSharesB,
            price: p,
            floatPct,
          }),
        closes: config.actuals.closes,
        disclosedLot: config.disclosedLots[benchmark.id] || null,
      }),
      latestClose,
    );
  });
  return result;
}
