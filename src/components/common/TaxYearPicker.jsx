import React from "react";
import {
  Box,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { TAX_YEARS } from "../../constants";

export const TaxYearPicker = ({ taxYear, onChange }) => (
  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
    <Typography variant="body2" color="text.secondary" id="tax-year-label">
      Tax year
    </Typography>
    <ToggleButtonGroup
      exclusive
      size="small"
      color="primary"
      value={String(taxYear)}
      onChange={(_, value) => value && onChange(value)}
      aria-labelledby="tax-year-label"
    >
      {TAX_YEARS.map((year) => (
        <ToggleButton
          key={year}
          value={String(year)}
          sx={{
            minHeight: { xs: 44, md: 32 },
            px: 1.5,
            py: 0,
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 600,
          }}
        >
          {year}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  </Box>
);
