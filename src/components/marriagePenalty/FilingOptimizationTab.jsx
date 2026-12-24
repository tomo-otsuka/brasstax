import React from "react";
import {
  Grid,
  Box,
  Typography,
  Card,
  CardContent,
  Divider,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
} from "@mui/material";
import { formatSignedCurrency } from "../../utils/formatters";
import { taxLabel } from "../../utils/taxLabel";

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

export function FilingOptimizationTab({ taxMFSCombined, taxMarried }) {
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
                  $
                  {(taxMFSCombined["Total Tax"] || 0).toLocaleString(
                    undefined,
                    { maximumFractionDigits: 0 },
                  )}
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
                  $
                  {taxMarried["Total Tax"].toLocaleString(undefined, {
                    maximumFractionDigits: 0,
                  })}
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
                  Difference: $
                  {Math.abs(totalDifference).toLocaleString(undefined, {
                    maximumFractionDigits: 0,
                  })}
                </Typography>
              </Box>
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

      {/* Detailed Breakdown Table (Separate vs Joint) */}
      <Box component="section">
        <Typography variant="h6" sx={{ mb: 2, px: 1, fontWeight: 600 }}>
          Breakdown by tax
        </Typography>
        <TableContainer
          component={Paper}
          elevation={0}
          variant="outlined"
          sx={{ borderRadius: 1, overflowX: "auto" }}
        >
          <Table aria-label="Tax filing separately vs jointly" size="medium">
            <TableHead>
              <TableRow sx={{ bgcolor: "action.hover" }}>
                <TableCell sx={{ fontWeight: 700 }}>Tax</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  Separately (both returns)
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  Jointly
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  Difference
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {Object.keys(taxMarried).map((key) => {
                const isTotal = key === "Total Tax";
                const valMFJ = taxMarried[key] || 0;
                const valMFS = taxMFSCombined[key] || 0;
                const diff = valMFJ - valMFS;

                return (
                  <TableRow
                    key={key}
                    sx={{
                      bgcolor: isTotal ? "action.selected" : "inherit",
                      "& .MuiTableCell-root": { py: 1.5 },
                    }}
                  >
                    <TableCell component="th" scope="row">
                      <Typography
                        variant={isTotal ? "subtitle1" : "body1"}
                        sx={{ fontWeight: isTotal ? 700 : 500 }}
                      >
                        {taxLabel(key)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body1">
                        $
                        {valMFS.toLocaleString(undefined, {
                          minimumFractionDigits: 0,
                          maximumFractionDigits: 0,
                        })}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body1">
                        $
                        {valMFJ.toLocaleString(undefined, {
                          minimumFractionDigits: 0,
                          maximumFractionDigits: 0,
                        })}
                      </Typography>
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{
                        color:
                          diff < 0
                            ? "success.main"
                            : diff > 0
                              ? "error.main"
                              : "text.secondary",
                        fontWeight: isTotal ? 700 : 600,
                      }}
                    >
                      <Box
                        sx={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 0.5,
                        }}
                      >
                        {Math.round(diff) === 0
                          ? "-"
                          : formatSignedCurrency(diff)}
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </>
  );
}
