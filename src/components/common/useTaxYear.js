import { useState } from "react";
import { TAX_YEAR, TAX_YEARS } from "../../constants";
import { enumParam, useUrlState } from "./useUrlState";

const YEAR_VALUES = TAX_YEARS.map(String);
const parseYear = enumParam(YEAR_VALUES, null);

/** The tax year for `date`, or the closest one with figures. */
export const taxYearFor = (date) =>
  Math.min(
    Math.max(...TAX_YEARS),
    Math.max(Math.min(...TAX_YEARS), date.getFullYear()),
  );

/**
 * The tax year picked on a page, kept in the URL as `year`.
 *
 * A page opened without inputs starts on `freshYear`. Links made before there
 * was a choice have inputs but no year, and keep the 2026 results they showed.
 *
 * Give the returned `url` to the page's other inputs instead of the one passed
 * in: it puts the year in every link, because the default changes with the date.
 */
export function useTaxYear(
  { searchParams, setSearchParams },
  freshYear = taxYearFor(new Date()),
) {
  const [defaultYear] = useState(() =>
    searchParams?.toString() ? TAX_YEAR : freshYear,
  );
  const url = {
    searchParams,
    setSearchParams: (next, options) => {
      if (!parseYear(next, "year")) next.set("year", defaultYear);
      setSearchParams?.(next, options);
    },
  };
  const [year, setTaxYear] = useUrlState(
    url,
    "year",
    enumParam(YEAR_VALUES, String(defaultYear)),
  );
  return { taxYear: Number(year), setTaxYear, url };
}
