import React from "react";
import { Box, Typography, Grid, Paper } from "@mui/material";
import { TrendingUp } from "@mui/icons-material";
import { Bar } from "react-chartjs-2";
import { demographicAnalysis } from "../../data/socialSecurityData";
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
        Return on Investment (ROI): Who Paid the Least & Got the Most?
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        While high earners receive the highest <strong>absolute</strong> monthly
        check, the true "winners" of Social Security are those who have the
        highest <strong>Return on Investment</strong> (Total Benefits Received ÷
        Total Taxes Paid). The formula heavily favors early generations,
        low-income earners, and single-earner married couples.
      </Typography>
      <Box sx={{ height: 320, width: "100%", mb: 3 }}>
        <Bar data={roiChartData} options={roiChartOptions} />
      </Box>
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
              WHO BENEFITS THE MOST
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
              WHO BENEFITS THE LEAST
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
