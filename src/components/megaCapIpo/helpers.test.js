import {
  formatMoneyShort,
  formatMoneyLong,
  formatDate,
  clampPrice,
  resolveTickerId,
  hydrateStateFromParams,
} from "./helpers";
import { IPO_CONFIGS, generateTradingDates } from "../../data/ipoConfigs";

describe("formatMoneyShort", () => {
  test("formats billions-denominated values with the right unit", () => {
    expect(formatMoneyShort(0)).toBe("$0M");
    expect(formatMoneyShort(0.25)).toBe("$250M");
    expect(formatMoneyShort(3.456)).toBe("$3.46B");
    expect(formatMoneyShort(1500)).toBe("$1.5T");
    expect(formatMoneyShort(0.9998)).toBe("$1.00B");
    expect(formatMoneyShort(999.999)).toBe("$1.0T");
  });
});

describe("formatMoneyLong", () => {
  test("spells out the unit", () => {
    expect(formatMoneyLong(0)).toBe("$0 Million");
    expect(formatMoneyLong(0.25)).toBe("$250 Million");
    expect(formatMoneyLong(3.456)).toBe("$3.46 Billion");
    expect(formatMoneyLong(1500)).toBe("$1.5 Trillion");
  });
});

describe("formatDate", () => {
  test("formats ISO dates as long US dates without timezone drift", () => {
    expect(formatDate("2026-06-12")).toBe("June 12, 2026");
  });

  test("returns an empty string for missing input", () => {
    expect(formatDate("")).toBe("");
    expect(formatDate(undefined)).toBe("");
  });
});

describe("clampPrice", () => {
  test("clamps to the slider range", () => {
    const range = { min: 25, max: 500 };
    expect(clampPrice(10, range)).toBe(25);
    expect(clampPrice(600, range)).toBe(500);
    expect(clampPrice(185, range)).toBe(185);
  });
});

describe("resolveTickerId", () => {
  test("normalizes known tickers and falls back to spcx", () => {
    expect(resolveTickerId("ANT")).toBe("ant");
    expect(resolveTickerId("spcx")).toBe("spcx");
    expect(resolveTickerId("nope")).toBe("spcx");
    expect(resolveTickerId(undefined)).toBe("spcx");
  });
});

describe("hydrateStateFromParams", () => {
  test("reads and clamps values from router params", () => {
    const cfg = IPO_CONFIGS.ant;
    const params = new URLSearchParams({
      price: "10000",
      day: "3",
      [cfg.floatToggle.paramKey]: "true",
      sp500Profitable: "true",
    });

    expect(hydrateStateFromParams("ant", params)).toEqual({
      price: cfg.priceSlider.max,
      daysSinceIpo: 3,
      floatToggleEnabled: true,
      sp500ProfitabilityMet: true,
    });
  });

  test("ignores invalid values", () => {
    const cfg = IPO_CONFIGS.ant;
    const dates = generateTradingDates(cfg.ipoDate, cfg.endDate);
    const params = new URLSearchParams({
      price: "abc",
      day: String(dates.length),
    });
    const defaults = hydrateStateFromParams("ant", new URLSearchParams());

    expect(hydrateStateFromParams("ant", params)).toEqual(defaults);
    expect(defaults.floatToggleEnabled).toBe(cfg.floatToggle.defaultValue);
    expect(defaults.sp500ProfitabilityMet).toBe(false);
  });
});
