import React from "react";
import {
  Grid,
  Box,
  Typography,
  Card,
  CardContent,
  Divider,
  Paper,
} from "@mui/material";
import { formatCurrency } from "../../utils/formatters";
import { TaxComparisonTable } from "./TaxComparisonTable";

// Keyed by the sign of the joint-minus-separate difference in whole dollars.
const OUTCOMES = {
  1: {
    title: "Filing separately may cost less",
    color: "error.light",
    bgcolor: "rgba(244, 63, 94, 0.1)",
  },
  [-1]: {
    title: "Filing jointly costs less",
    color: "success.light",
    bgcolor: "rgba(16, 185, 129, 0.1)",
  },
  0: {
    title: "Both ways of filing cost the same",
    color: "text.primary",
    bgcolor: "rgba(161, 161, 170, 0.1)",
  },
};

export function FilingOptimizationTab({
  taxMFSCombined,
  taxMarried,
  splitsIncome,
}) {
  const totalDifference = taxMarried["Total Tax"] - taxMFSCombined["Total Tax"];
  const outcome =
    OUTCOMES[Math.sign(Math.round(totalDifference))] || OUTCOMES[0];

  return (
    <>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card variant="outlined">
            <CardContent>
              <Typography
                variant="subtitle2"
                color="text.secondary"
                gutterBottom
              >
                Your estimated total tax
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 1,
                }}
              >
                <Typography variant="body1">Filing separately</Typography>
                <Typography variant="h6">
                  {formatCurrency(taxMFSCombined["Total Tax"])}
                </Typography>
              </Box>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 2,
                }}
              >
                <Typography variant="body1">Filing jointly</Typography>
                <Typography variant="h6">
                  {formatCurrency(taxMarried["Total Tax"])}
                </Typography>
              </Box>
              <Divider sx={{ my: 2 }} />
              <Box
                sx={{
                  p: 2,
                  borderRadius: 1,
                  bgcolor: outcome.bgcolor,
                  color: outcome.color,
                }}
              >
                <Typography variant="subtitle1" fontWeight="bold">
                  {outcome.title}
                </Typography>
                <Typography variant="body2">
                  Difference: {formatCurrency(Math.abs(totalDifference))}
                </Typography>
              </Box>
              {splitsIncome && (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 2 }}
                >
                  Yours is a community property state, so each separate return
                  reports half of what you both earn. This assumes all your
                  income is shared. Income from property one of you owned before
                  marrying may not be.
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper
            variant="outlined"
            sx={{
              p: 2,
              bgcolor: "warning.main", // Fallback
              background: "rgba(245, 158, 11, 0.05)",
              borderColor: "rgba(245, 158, 11, 0.3)",
            }}
          >
            <Typography
              variant="subtitle1"
              gutterBottom
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                color: "warning.light",
                fontWeight: 700,
              }}
            >
              ⚠️ What filing separately can cost you
            </Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              These aren't included in the totals here. Filing separately
              usually limits or rules out:
            </Typography>
            <ul style={{ margin: 0, paddingLeft: "20px" }}>
              <li>
                <Typography variant="body2">
                  The premium tax credit for marketplace health insurance
                </Typography>
              </li>
              <li>
                <Typography variant="body2">
                  The standard deduction, if your spouse itemizes: you both have
                  to choose the same one
                </Typography>
              </li>
              <li>
                <Typography variant="body2">
                  The Earned Income Tax Credit, in most cases
                </Typography>
              </li>
              <li>
                <Typography variant="body2">
                  The student loan interest deduction
                </Typography>
              </li>
              <li>
                <Typography variant="body2">
                  The American Opportunity and Lifetime Learning education
                  credits
                </Typography>
              </li>
              <li>
                <Typography variant="body2">
                  The child and dependent care credit, in most cases
                </Typography>
              </li>
              <li>
                <Typography variant="body2">
                  Direct Roth IRA contributions, which phase out by $10,000 of
                  income if you lived together during the year
                </Typography>
              </li>
            </ul>
          </Paper>
        </Grid>
      </Grid>

      <TaxComparisonTable
        other={taxMFSCombined}
        joint={taxMarried}
        otherLabel="Separately"
        ariaLabel="Tax filing separately vs jointly"
      />
    </>
  );
}
