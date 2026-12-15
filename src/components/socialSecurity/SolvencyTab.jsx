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
        Solvency & Trust Fund Depletion
      </Typography>
      <Alert
        severity="warning"
        icon={<Warning />}
        sx={{ borderRadius: 3, mb: 3 }}
      >
        <Typography variant="body1">
          <strong>Warning:</strong> Based on the 2026 Trustees Report
          (Intermediate Assumptions), the OASI trust fund is projected to be
          depleted in Q4 <strong>2032</strong> (paying <strong>78%</strong> of
          scheduled benefits), and the combined OASDI trust fund in Q3{" "}
          <strong>2034</strong> (paying <strong>83%</strong> of scheduled
          benefits).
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
              75-YEAR SOLVENCY REQUIREMENTS
            </Typography>
            <Grid container spacing={3}>
              {[
                {
                  label: "Actuarial Deficit",
                  value: solvencyNumbers.actuarialDeficitPctPayroll,
                  icon: <TrendingDown />,
                },
                {
                  label: "Open-Group Unfunded Obligation",
                  value: solvencyNumbers.unfundedObligationTrillions,
                  icon: <AccountBalance />,
                },
                {
                  label: "Payroll Tax Increase Needed",
                  value: solvencyNumbers.payrollTaxIncreaseNeeded,
                  icon: <AttachMoney />,
                },
                {
                  label: "Benefit Reduction Needed",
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
              HISTORICAL DEPLETION PROJECTIONS
            </Typography>
            <Box sx={{ height: 250 }}>
              <Line
                data={historicalProjectionData}
                options={historicalProjectionOptions}
              />
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
