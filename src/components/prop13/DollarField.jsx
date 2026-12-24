import React from "react";
import { InputAdornment, TextField } from "@mui/material";

const wholeDollars = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});

/**
 * Whole-dollar input that shows thousands separators and is empty at 0.
 * Anything pasted after a decimal point is dropped.
 */
export const DollarField = ({ value, onValueChange, ...props }) => (
  <TextField
    fullWidth
    {...props}
    type="text"
    value={value ? wholeDollars.format(value) : ""}
    onChange={(e) =>
      onValueChange(Number(e.target.value.split(".")[0].replace(/\D/g, "")))
    }
    InputProps={{
      startAdornment: <InputAdornment position="start">$</InputAdornment>,
    }}
  />
);
