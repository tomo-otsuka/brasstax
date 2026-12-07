import React from "react";
import { Chip, Tooltip } from "@mui/material";
import { InfoOutlined } from "@mui/icons-material";
import { TAX_YEAR } from "../../constants/taxRates";

export const TaxYearBadge = ({ year = String(TAX_YEAR) }) => {
  return (
    <Tooltip
      title={`Calculations are based on ${year} tax brackets and limits.`}
    >
      <Chip
        label={`Tax Year ${year}`}
        size="small"
        variant="outlined"
        color="primary"
        icon={<InfoOutlined sx={{ fontSize: "15px !important" }} />}
        sx={{
          fontFamily: "'JetBrains Mono', monospace",
          fontWeight: 600,
          borderRadius: 1,
          height: 24,
          bgcolor: "rgba(212, 175, 87, 0.1)",
          borderColor: "rgba(212, 175, 87, 0.35)",
          "& .MuiChip-label": { px: 1, fontSize: "0.72rem" },
        }}
      />
    </Tooltip>
  );
};
