import React from "react";
import { Link as RouterLink } from "react-router-dom";
import { Chip, Box } from "@mui/material";

/** Links to example inputs. `sharedParams` are added to every link. */
export const PresetList = ({ presets, basePath, sharedParams }) => {
  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
      {presets.map((preset) => {
        const searchParams = new URLSearchParams({
          ...sharedParams,
          ...preset.params,
        }).toString();
        const to = `${basePath}?${searchParams}`;
        return (
          <Chip
            key={preset.name}
            label={preset.name}
            component={RouterLink}
            to={to}
            clickable
          />
        );
      })}
    </Box>
  );
};
