import { useMemo } from "react";
import { getCityOptions } from "../../data/cityTaxData";
import { hasCommuterRate } from "../../utils/cityTax";
import { enumParam, numberParam, useUrlState } from "./useUrlState";

const readString = (searchParams, key) => searchParams?.get(key) || "";

/**
 * City tax inputs, kept in the URL. `city` goes to `calculateTax` (null when no
 * city in `selectedState` is chosen) and `fieldProps` to `CityTaxField`.
 */
export function useCityTax(url, selectedState, options) {
  const [cityId, setCityId] = useUrlState(url, "city", readString, options);
  const [cityTie, setCityTie] = useUrlState(
    url,
    "cityTie",
    enumParam(["live", "work"], "live"),
    options,
  );
  const [cityRate, setCityRate] = useUrlState(
    url,
    "cityRate",
    numberParam(1, { min: 0, max: 100 }),
    options,
  );

  const cities = getCityOptions(selectedState);
  const selected = cities.find(({ id }) => id === cityId);
  const id = selected?.id;
  const worksOnly =
    cityTie === "work" && Boolean(selected && hasCommuterRate(selected));
  const city = useMemo(
    () => (id ? { id, worksOnly, rate: cityRate / 100 } : null),
    [id, worksOnly, cityRate],
  );

  return {
    city,
    hasCities: cities.length > 0,
    fieldProps: {
      cities,
      selected,
      worksOnly,
      cityRate,
      onCityChange: (value) => setCityId(value, value || null),
      onTieChange: setCityTie,
      onRateChange: setCityRate,
    },
  };
}
