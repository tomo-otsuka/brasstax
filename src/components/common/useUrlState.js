import { useState } from "react";
import {
  getBooleanParam,
  getEnumParam,
  getNumericParam,
  updateSearchParams,
} from "../../utils/urlParams";

/**
 * State that is seeded from a URL search param and written back to it on
 * every update, so the page can be shared as a link.
 *
 * `url` is `{ searchParams, setSearchParams }` as passed to each page.
 * `parse(searchParams, key)` reads the initial value; use the `numberParam`,
 * `enumParam` and `booleanParam` helpers below.
 *
 * The returned setter takes `(value, urlValue = value)`: the second argument
 * stores something else in the URL, such as null to drop the param.
 *
 * The URL is only read on mount. App keys each page with `useVisitKey`, so
 * opening a link to the page that is already open mounts it afresh.
 */
export function useUrlState(url, key, parse) {
  const { searchParams, setSearchParams } = url;
  const [value, setValue] = useState(() => parse(searchParams, key));

  const setAndSync = (next, urlValue = next) => {
    setValue(next);
    updateSearchParams(searchParams, setSearchParams, { [key]: urlValue });
  };

  return [value, setAndSync];
}

export const numberParam = (defaultValue, bounds) => (searchParams, key) =>
  getNumericParam(searchParams, key, defaultValue, bounds);

export const integerParam = (defaultValue, bounds) => (searchParams, key) =>
  Math.floor(getNumericParam(searchParams, key, defaultValue, bounds));

export const enumParam = (allowedValues, defaultValue) => (searchParams, key) =>
  getEnumParam(searchParams, key, allowedValues, defaultValue);

export const booleanParam = (defaultValue) => (searchParams, key) =>
  getBooleanParam(searchParams, key, defaultValue);
