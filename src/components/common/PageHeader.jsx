import React from "react";
import { Box, Grid, Typography } from "@mui/material";
import { ShareButton } from "./ShareButton";
import { TaxYearPicker } from "./TaxYearPicker";

/** Title, tax year picker, one-line summary and Share button of a tax page. */
export const PageHeader = ({
  title,
  subtitle,
  taxYear,
  onTaxYearChange,
  onCopy,
  shareVariant = "contained",
  titleSx,
  sx,
}) => (
  <Grid
    container
    component="header"
    spacing={2}
    alignItems="center"
    sx={{ mb: 2, ...sx }}
  >
    <Grid size="grow">
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          columnGap: 2,
          rowGap: 1,
          mb: 1,
        }}
      >
        <Typography variant="h4" component="h1" sx={titleSx}>
          {title}
        </Typography>
        <TaxYearPicker taxYear={taxYear} onChange={onTaxYearChange} />
      </Box>
      <Typography variant="body2" color="text.secondary">
        {subtitle}
      </Typography>
    </Grid>
    <Grid>
      <ShareButton onCopy={onCopy} variant={shareVariant} />
    </Grid>
  </Grid>
);
