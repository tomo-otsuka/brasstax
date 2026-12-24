import {
  formatCurrency,
  formatCompactCurrency,
  formatSignedCurrency,
} from "./formatters";

describe("formatCurrency", () => {
  test("formats whole dollars by default", () => {
    expect(formatCurrency(1234.56)).toBe("$1,235");
    expect(formatCurrency(-500)).toBe("-$500");
  });

  test("respects fraction digit options", () => {
    expect(
      formatCurrency(1234.5, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    ).toBe("$1,234.50");
  });

  test("treats non-finite input as zero", () => {
    expect(formatCurrency(NaN)).toBe("$0");
    expect(formatCurrency(Infinity)).toBe("$0");
    expect(formatCurrency("abc")).toBe("$0");
    expect(formatCurrency("42")).toBe("$42");
  });
});

describe("formatCompactCurrency", () => {
  test.each([
    [1.25e12, "$1.3T"],
    [3.4e9, "$3.4B"],
    [5.6e6, "$5.6M"],
    [7800, "$7.8K"],
    [999, "$999"],
    [950000, "$950.0K"],
    [999949, "$999.9K"],
    [999999, "$1.0M"],
    [-999999999, "-$1.0B"],
    [-2.5e6, "-$2.5M"],
    [NaN, "$0"],
  ])("%p -> %s", (value, expected) => {
    expect(formatCompactCurrency(value)).toBe(expected);
  });
});

describe("formatSignedCurrency", () => {
  test("puts the sign before the dollar sign", () => {
    expect(formatSignedCurrency(1234.4)).toBe("+$1,234");
    expect(formatSignedCurrency(-1234.6)).toBe("-$1,235");
  });

  test("shows zero without a sign, including values that round to zero", () => {
    expect(formatSignedCurrency(0)).toBe("$0");
    expect(formatSignedCurrency(-0.4)).toBe("$0");
    expect(formatSignedCurrency(NaN)).toBe("$0");
  });
});
