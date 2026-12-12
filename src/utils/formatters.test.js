import { formatCurrency, formatCompactCurrency } from "./formatters";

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
    [-2.5e6, "-$2.5M"],
    [NaN, "$0"],
  ])("%p -> %s", (value, expected) => {
    expect(formatCompactCurrency(value)).toBe(expected);
  });
});
