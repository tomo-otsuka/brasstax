import {
  getNumericParam,
  getEnumParam,
  getBooleanParam,
  updateSearchParams,
} from "./urlParams";
import { formatCurrency, formatCompactCurrency } from "./formatters";

describe("urlParams helpers", () => {
  test("getNumericParam handles missing, empty, zero, valid, invalid, and clamping", () => {
    const params = new URLSearchParams({
      zero: "0",
      valid: "42",
      empty: "",
      bad: "abc",
      inf: "Infinity",
      high: "500",
      low: "-20",
    });

    expect(getNumericParam(params, "missing", 99)).toBe(99);
    expect(getNumericParam(params, "empty", 99)).toBe(99);
    expect(getNumericParam(params, "zero", 99)).toBe(0);
    expect(getNumericParam(params, "valid", 99)).toBe(42);
    expect(getNumericParam(params, "bad", 99)).toBe(99);
    expect(getNumericParam(params, "inf", 99)).toBe(99);
    expect(getNumericParam(params, "high", 99, { min: 0, max: 100 })).toBe(100);
    expect(getNumericParam(params, "low", 99, { min: 0, max: 100 })).toBe(0);
  });

  test("getEnumParam validates against allowed values", () => {
    const params = new URLSearchParams({
      status: "single",
      invalid: "bogus",
    });
    const allowed = ["single", "married-filing-jointly"];

    expect(getEnumParam(params, "status", allowed, "default")).toBe("single");
    expect(getEnumParam(params, "invalid", allowed, "single")).toBe("single");
    expect(getEnumParam(params, "missing", allowed, "single")).toBe("single");
  });

  test("getBooleanParam parses true/false strings", () => {
    const params = new URLSearchParams({ t: "true", f: "false", x: "yes" });
    expect(getBooleanParam(params, "t", false)).toBe(true);
    expect(getBooleanParam(params, "f", true)).toBe(false);
    expect(getBooleanParam(params, "x", true)).toBe(true);
    expect(getBooleanParam(params, "missing", false)).toBe(false);
  });

  test("updateSearchParams updates multiple keys atomically and deletes null/undefined", () => {
    const initial = new URLSearchParams({ a: "1", b: "2", c: "3" });
    const setSearchParams = jest.fn();

    updateSearchParams(initial, setSearchParams, {
      a: "10",
      b: null,
      c: undefined,
      d: "new",
    });

    expect(setSearchParams).toHaveBeenCalledTimes(1);
    const [nextParams, options] = setSearchParams.mock.calls[0];
    expect(nextParams.get("a")).toBe("10");
    expect(nextParams.has("b")).toBe(false);
    expect(nextParams.has("c")).toBe(false);
    expect(nextParams.get("d")).toBe("new");
    expect(options).toEqual({ replace: true });
  });

  test("updateSearchParams keeps an update made before the page re-rendered", () => {
    const initial = new URLSearchParams({ a: "1" });
    const setSearchParams = jest.fn();
    updateSearchParams(initial, setSearchParams, { b: "2" });
    updateSearchParams(initial, setSearchParams, { c: "3" });
    const [last] = setSearchParams.mock.calls[1];
    expect(last.toString()).toBe("a=1&b=2&c=3");
    expect(initial.toString()).toBe("a=1");
  });
});

describe("formatters", () => {
  test("formatCurrency formats numbers and guards non-finite inputs", () => {
    expect(formatCurrency(1234)).toBe("$1,234");
    expect(formatCurrency(-500)).toBe("-$500");
    expect(formatCurrency(NaN)).toBe("$0");
    expect(
      formatCurrency(1234.56, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    ).toBe("$1,234.56");
  });

  test("formatCompactCurrency formats large, negative, and non-finite amounts", () => {
    expect(formatCompactCurrency(1500000000000)).toBe("$1.5T");
    expect(formatCompactCurrency(2500000000)).toBe("$2.5B");
    expect(formatCompactCurrency(3400000)).toBe("$3.4M");
    expect(formatCompactCurrency(-15000)).toBe("-$15.0K");
    expect(formatCompactCurrency(450)).toBe("$450");
    expect(formatCompactCurrency(Infinity)).toBe("$0");
  });
});
