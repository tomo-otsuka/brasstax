import React from "react";
import { Box, Typography, Grid, Paper, Alert } from "@mui/material";
import {
  Warning,
  AttachMoney,
  TrendingDown,
  AccountBalance,
} from "@mui/icons-material";
import { Line } from "react-chartjs-2";
import { solvencyNumbers } from "../../data/socialSecurityData";
import {
  historicalProjectionData,
  historicalProjectionOptions,
} from "./charts";

export function SolvencyTab() {
  return (
    <Box>
      <Typography
        variant="h5"
        sx={{
          mb: 3,
          fontWeight: "bold",
          display: "flex",
          alignItems: "center",
          gap: 1.5,
        }}
      >
        <Warning color="warning" />
        When the trust funds run out
      </Typography>
      <Alert
        severity="warning"
        icon={<Warning />}
        sx={{ borderRadius: 3, mb: 3 }}
      >
        <Typography variant="body1">
          The 2026 Trustees Report projects that the retirement trust fund
          (OASI) will run out in the fourth quarter of <strong>2032</strong>.
          Incoming taxes would then cover <strong>78%</strong> of scheduled
          benefits. Combined with the disability fund (OASDI), the money would
          last until the third quarter of <strong>2034</strong> and then cover{" "}
          <strong>83%</strong>. These are the report's intermediate assumptions.
        </Typography>
      </Alert>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper
            elevation={0}
            variant="outlined"
            sx={{ p: 3, borderRadius: 3 }}
          >
            <Typography
              variant="subtitle2"
              color="primary"
              gutterBottom
              fontWeight="600"
            >
              What it would take to fix it for 75 years
            </Typography>
            <Grid container spacing={3}>
              {[
                {
                  label: "Gap between income and costs",
                  value: solvencyNumbers.actuarialDeficitPctPayroll,
                  icon: <TrendingDown />,
                },
                {
                  label: "Size of the shortfall",
                  value: solvencyNumbers.unfundedObligationTrillions,
                  icon: <AccountBalance />,
                },
                {
                  label: "If fixed only by raising the payroll tax",
                  value: solvencyNumbers.payrollTaxIncreaseNeeded,
                  icon: <AttachMoney />,
                },
                {
                  label: "If fixed only by cutting benefits",
                  value: solvencyNumbers.benefitReductionNeededPct,
                  icon: <TrendingDown color="error" />,
                },
              ].map((item) => (
                <Grid size={{ xs: 12 }} key={item.label}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 1.5,
                    }}
                  >
                    <Box sx={{ mt: 0.5 }}>{item.icon}</Box>
                    <Box>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        display="block"
                      >
                        {item.label}
                      </Typography>
                      <Typography variant="body1" fontWeight="600">
                        {item.value}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper
            elevation={0}
            variant="outlined"
            sx={{ p: 3, borderRadius: 3, height: "100%" }}
          >
            <Typography
              variant="subtitle2"
              color="primary"
              gutterBottom
              fontWeight="600"
            >
              How the projected date has moved
            </Typography>
            <Box sx={{ height: 250 }}>
              <Line
                data={historicalProjectionData}
                options={historicalProjectionOptions}
                aria-label="Line chart of the year each past Trustees Report projected the trust funds would run out"
              />
            </Box>
            <Typography variant="caption" color="text.secondary">
              For the retirement and disability funds combined. The 1983 and
              1984 reports projected they would last at least 75 years.
            </Typography>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
