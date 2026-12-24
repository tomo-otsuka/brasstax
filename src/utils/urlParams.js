/**
 * Parse a numeric URL search param with finite validation and optional clamping.
 */
export function getNumericParam(
  searchParams,
  key,
  defaultValue,
  { min = -Infinity, max = Infinity } = {},
) {
  const raw = searchParams?.get(key);
  if (raw === null || raw === undefined || raw.trim() === "") {
    return defaultValue;
  }
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) {
    return defaultValue;
  }
  return Math.min(max, Math.max(min, parsed));
}

/**
 * Parse an enum URL search param, falling back if missing or not in allowedValues.
 */
export function getEnumParam(searchParams, key, allowedValues, defaultValue) {
  const raw = searchParams?.get(key);
  if (raw === null || raw === undefined) {
    return defaultValue;
  }
  const allowed =
    allowedValues instanceof Set ? allowedValues : new Set(allowedValues);
  return allowed.has(raw) ? raw : defaultValue;
}

/**
 * Parse a boolean URL search param ("true" / "false"), falling back otherwise.
 */
export function getBooleanParam(searchParams, key, defaultValue = false) {
  const raw = searchParams?.get(key);
  if (raw === "true") return true;
  if (raw === "false") return false;
  return defaultValue;
}

// The latest params built from each `searchParams` object. The router renders a
// new address a moment after it is set, so an input changed in between still
// holds the old params, and starting from those would undo the first change.
const latestParams = new WeakMap();

/**
 * Atomically apply one or more key/value updates to URLSearchParams.
 * Null or undefined values remove the key.
 */
export function updateSearchParams(
  searchParams,
  setSearchParams,
  updates,
  { replace = true } = {},
) {
  if (!setSearchParams) return;
  const next = new URLSearchParams(
    latestParams.get(searchParams) || searchParams || undefined,
  );
  Object.entries(updates).forEach(([key, value]) => {
    if (value === null || value === undefined) {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
  });
  if (searchParams) latestParams.set(searchParams, next);
  setSearchParams(next, { replace });
}
