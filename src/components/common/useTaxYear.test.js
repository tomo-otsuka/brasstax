import { act, renderHook } from "@testing-library/react";
import { taxYearFor, useTaxYear } from "./useTaxYear";

const render = (query, freshYear) => {
  const setSearchParams = jest.fn();
  const { result } = renderHook(() =>
    useTaxYear(
      { searchParams: new URLSearchParams(query), setSearchParams },
      freshYear,
    ),
  );
  return { result, setSearchParams };
};

test("taxYearFor stays within the years with figures", () => {
  expect(taxYearFor(new Date(2025, 5, 1))).toBe(2026);
  expect(taxYearFor(new Date(2026, 11, 31))).toBe(2026);
  expect(taxYearFor(new Date(2027, 0, 1))).toBe(2027);
  expect(taxYearFor(new Date(2030, 0, 1))).toBe(2027);
});

test.each([
  ["", 2027, 2027],
  ["income=5", 2027, 2026],
  ["income=5&year=2027", 2026, 2027],
  ["year=1999", 2027, 2026],
])("?%s opens with %d as the fresh year on %d", (query, fresh, expected) => {
  expect(render(query, fresh).result.current.taxYear).toBe(expected);
});

test("every link gets the year, whichever input changed", () => {
  const { result, setSearchParams } = render("", 2027);
  result.current.url.setSearchParams(new URLSearchParams("income=5"), {});
  expect(setSearchParams.mock.calls[0][0].toString()).toBe(
    "income=5&year=2027",
  );
  act(() => result.current.setTaxYear("2026"));
  expect(result.current.taxYear).toBe(2026);
  expect(setSearchParams.mock.calls[1][0].get("year")).toBe("2026");
});
