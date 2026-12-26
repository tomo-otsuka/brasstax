import React from "react";
import { Box, Typography, Grid, Paper, Link } from "@mui/material";
import { TrendingUp } from "@mui/icons-material";
import { Bar } from "react-chartjs-2";
import {
  demographicAnalysis,
  roiComparison,
} from "../../data/socialSecurityData";
import { roiChartData, roiChartOptions } from "./charts";

export function RoiTab() {
  return (
    <Box>
      <Typography
        variant="h5"
        sx={{
          mb: 2,
          fontWeight: "bold",
          display: "flex",
          alignItems: "center",
          gap: 1.5,
        }}
      >
        <TrendingUp color="primary" />
        Who gets the most back?
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        High earners get the biggest monthly checks, but not the best deal.
        Dividing the <strong>benefits people receive</strong> by the{" "}
        <strong>taxes they paid</strong> shows who comes out ahead: the first
        retirees, low earners, and married couples with one earner.
      </Typography>
      <Box sx={{ height: 320, width: "100%", mb: 1 }}>
        <Bar
          data={roiChartData}
          options={roiChartOptions}
          aria-label="Bar chart of benefits received for each dollar of tax paid, by type of worker"
        />
      </Box>
      <Typography
        variant="caption"
        color="text.secondary"
        component="p"
        sx={{ mb: 3 }}
      >
        Apart from Fuller, these are{" "}
        <Link
          href="https://www.ssa.gov/oact/NOTES/ran7/an2025-7.pdf"
          target="_blank"
          rel="noopener noreferrer"
        >
          Social Security&apos;s own estimates
        </Link>{" "}
        for people born in 1964, with men as the single workers. They count the
        worker&apos;s and employer&apos;s taxes, interest on those taxes, and
        disability and survivor benefits. They assume promised benefits are paid
        in full. If benefits are cut when the trust funds run out, the last four
        drop to{" "}
        {roiComparison
          .filter((r) => r.payableRatio)
          .map((r) => `${r.payableRatio}x`)
          .join(", ")}
        .
      </Typography>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3,
              borderLeft: "4px solid #66bb6a",
              background: "rgba(102, 187, 106, 0.05)",
            }}
          >
            <Typography
              variant="subtitle2"
              color="success.main"
              gutterBottom
              fontWeight="700"
            >
              Who gets the most back
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {demographicAnalysis.benefitMost.map((b) => (
                <Box key={b.label}>
                  <Typography variant="body2" fontWeight="700">
                    {b.label}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {b.detail}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3,
              borderLeft: "4px solid #ef5350",
              background: "rgba(239, 83, 80, 0.05)",
            }}
          >
            <Typography
              variant="subtitle2"
              color="error.main"
              gutterBottom
              fontWeight="700"
            >
              Who gets the least back
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {demographicAnalysis.benefitLeast.map((b) => (
                <Box key={b.label}>
                  <Typography variant="body2" fontWeight="700">
                    {b.label}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {b.detail}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
