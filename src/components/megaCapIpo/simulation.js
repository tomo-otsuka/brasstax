import {
  aggregateLots,
  buildLots,
  getActualClose,
} from "../../data/ipoActuals";
import {
  INDEX_BENCHMARKS,
  calendarDaysBetween,
  floatPercentForDate,
  indexSharesForDate,
} from "../../data/ipoConfigs";

/**
 * Index weight (percent) of the IPO in `benchmark` at share price `price` when
 * the index counts `indexSharesB` billion shares, up to the benchmark's
 * weight limit if it has one.
 */
export function indexWeightPct({ benchmark, price, indexSharesB }) {
  const countedCapB = price * indexSharesB;
  const weight = (countedCapB / (benchmark.marketCapB + countedCapB)) * 100;
  return Math.min(weight, benchmark.maxWeightPct ?? 100);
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

    floatValues.push(floatPercentForDate(config, dateStr, floatToggleEnabled));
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
              price: priceForDate,
              indexSharesB: indexSharesForDate(
                config,
                benchmark,
                dateStr,
                floatToggleEnabled,
              ),
            })
          : 0,
      );
    });
  });

  return { dates, floatValues, weightsByBenchmark, actualPrices };
}

/** Trading days on which the shares counted by `benchmark` change. */
export function indexShareChanges({
  config,
  benchmark,
  dates,
  floatToggleEnabled,
}) {
  const sharesOn = (dateStr) =>
    indexSharesForDate(config, benchmark, dateStr, floatToggleEnabled);
  const events = [];
  for (let i = 1; i < dates.length; i++) {
    const sharesBeforeB = sharesOn(dates[i - 1]);
    const sharesAfterB = sharesOn(dates[i]);
    if (sharesAfterB !== sharesBeforeB) {
      events.push({ date: dates[i], sharesBeforeB, sharesAfterB });
    }
  }
  return events;
}

/**
 * Per-benchmark ledger of what index funds bought at inclusion and at later
 * reviews, up to and including `asOfDate`, valued at `latestClose`. S&P 500 is
 * null until the profit rule is met.
 */
export function buildInclusionLedgers({
  config,
  dates,
  floatToggleEnabled,
  sp500ProfitabilityMet,
  latestClose,
  asOfDate,
}) {
  const result = {};
  INDEX_BENCHMARKS.forEach((benchmark) => {
    if (benchmark.id === "sp500" && !sp500ProfitabilityMet) {
      result[benchmark.id] = null;
      return;
    }
    const inc = config.inclusions[benchmark.id];
    const events = [
      {
        date: inc.executionDate,
        sharesBeforeB: null,
        sharesAfterB: indexSharesForDate(
          config,
          benchmark,
          inc.executionDate,
          floatToggleEnabled,
        ),
      },
      ...indexShareChanges({
        config,
        benchmark,
        dates,
        floatToggleEnabled,
      }).filter((ev) => ev.date > inc.effectiveDate),
    ].filter((ev) => ev.date <= asOfDate);
    result[benchmark.id] = aggregateLots(
      buildLots({
        events,
        aumB: benchmark.aumB,
        weightPct: (price, indexSharesB) =>
          indexWeightPct({ benchmark, price, indexSharesB }),
        closes: config.actuals.closes,
      }),
      latestClose,
    );
  });
  return result;
}
