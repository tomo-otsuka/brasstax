import React, { useState } from "react";
import { TextField } from "@mui/material";

const stripLeadingZeros = (text) => text.replace(/^(-?)0+(?=\d)/, "$1");

/**
 * Numeric TextField. Shows exactly what is being typed (an empty field, a
 * lone "-", "1.") while `onValueChange` always gets a number within
 * `min`/`max`; an empty field counts as 0, or as null with `allowEmpty`. On
 * blur, or when `value` changes from elsewhere, it shows `value` again.
 */
export function NumberField({
  value,
  onValueChange,
  min = -Infinity,
  max = Infinity,
  allowEmpty = false,
  inputProps,
  ...props
}) {
  const [draft, setDraft] = useState(null);
  // `|| 0` also turns -0 into 0.
  const toNumber = (text) =>
    allowEmpty && text.trim() === ""
      ? null
      : Math.min(max, Math.max(min, Number(text) || 0)) || 0;
  const isDraftCurrent = draft !== null && toNumber(draft) === value;

  return (
    <TextField
      {...props}
      type="number"
      value={isDraftCurrent ? draft : String(value ?? "")}
      onChange={(e) => {
        const text = stripLeadingZeros(e.target.value);
        setDraft(text);
        onValueChange(toNumber(text));
      }}
      onBlur={() => setDraft(null)}
      inputProps={{
        ...inputProps,
        ...(Number.isFinite(min) && { min }),
        ...(Number.isFinite(max) && { max }),
      }}
    />
  );
}
