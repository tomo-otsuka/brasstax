import React from "react";
import { NumberField } from "./NumberField";
import {
  MenuItem,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import { hasCommuterRate } from "../../utils/cityTax";

const percent = (rate) =>
  `${(rate * 100).toLocaleString("en-US", { maximumFractionDigits: 2 })}%`;

const BASE_TEXT = {
  wages: "of wages",
  allIncome: "of wages and capital gains",
  stateTax: "of your state income tax",
};

function describeCity(city, worksOnly, isCounty) {
  if (!city && isCounty) {
    return "Every county here charges its own income tax. Pick yours to add it.";
  }
  if (city?.isCounty) {
    return city.rate
      ? `${percent(city.rate)} of your taxable income in this state.`
      : "The rate goes up with your taxable income in this state.";
  }
  if (!city) return "Some cities here add their own income tax.";
  if (city.isOther) return "This rate applies to wages only.";
  if (city.brackets) return "Only city residents pay this. Commuters don't.";

  const { rate, base } = worksOnly ? city.nonresident : city.resident;
  const summary = `${percent(rate)} ${BASE_TEXT[base]}`;
  if (!hasCommuterRate(city)) {
    return `${summary}, whether you live or work here.`;
  }
  return [`${summary}.`, !worksOnly && city.note].filter(Boolean).join(" ");
}

/**
 * Optional city or county tax picker for the selected state. Takes `fieldProps` from
 * `useCityTax`; render it only when the state has cities to offer.
 */
export function CityTaxField({
  cities,
  selected,
  worksOnly,
  cityRate,
  onCityChange,
  onTieChange,
  onRateChange,
  variant = "filled",
  size = "small",
}) {
  const isCounty = Boolean(cities[0]?.isCounty);
  return (
    <>
      <TextField
        select
        id="city-tax"
        label={isCounty ? "County tax" : "City tax (optional)"}
        value={selected?.id || ""}
        onChange={(e) => onCityChange(e.target.value)}
        fullWidth
        variant={variant}
        size={size}
        helperText={describeCity(selected, worksOnly, isCounty)}
        SelectProps={{ displayEmpty: true }}
        InputLabelProps={{ shrink: true }}
      >
        <MenuItem value="">None</MenuItem>
        {cities.map(({ id, readable }) => (
          <MenuItem key={id} value={id}>
            {readable}
          </MenuItem>
        ))}
      </TextField>
      {selected && hasCommuterRate(selected) && (
        <ToggleButtonGroup
          exclusive
          fullWidth
          size="small"
          value={worksOnly ? "work" : "live"}
          onChange={(_, value) => value && onTieChange(value)}
          aria-label="Whether you live or work in the city"
          sx={{ mt: 1.5 }}
        >
          <ToggleButton
            value="live"
            sx={{ minHeight: 44, textTransform: "none" }}
          >
            I live here
          </ToggleButton>
          <ToggleButton
            value="work"
            sx={{ minHeight: 44, textTransform: "none" }}
          >
            I only work here
          </ToggleButton>
        </ToggleButtonGroup>
      )}
      {selected?.isOther && (
        <NumberField
          label="City tax rate (%)"
          value={cityRate}
          onValueChange={onRateChange}
          min={0}
          max={100}
          fullWidth
          variant={variant}
          size={size}
          inputProps={{ step: 0.1 }}
          sx={{ mt: 1.5 }}
        />
      )}
    </>
  );
}
