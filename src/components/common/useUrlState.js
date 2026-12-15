import { useEffect, useRef, useState } from "react";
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
 * lets a text input keep its raw string in the URL while state holds a number.
 *
 * With `syncFromUrl`, state is re-read whenever the URL changes, so links that
 * only change the query string (such as presets) update the page.
 */
export function useUrlState(url, key, parse, { syncFromUrl = false } = {}) {
  const { searchParams, setSearchParams } = url;
  const [value, setValue] = useState(() => parse(searchParams, key));

  const parseRef = useRef(parse);
  parseRef.current = parse;
  useEffect(() => {
    if (syncFromUrl) setValue(parseRef.current(searchParams, key));
  }, [syncFromUrl, searchParams, key]);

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

/**
 * onChange handler for a numeric TextField bound to a `useUrlState` setter:
 * state gets the number, the URL keeps exactly what was typed.
 */
export const handleNumberInput = (setter) => (e) =>
  setter(Number(e.target.value), e.target.value);
