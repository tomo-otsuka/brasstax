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

export function FilingOptimizationTab({ taxMFSCombined, taxMarried }) {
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
                Separate (MFS) vs Joint (MFJ)
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 1,
                }}
              >
                <Typography variant="body1">Separate Tax Liability:</Typography>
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
                <Typography variant="body1">Joint Tax Liability:</Typography>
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
                  bgcolor:
                    taxMarried["Total Tax"] < taxMFSCombined["Total Tax"]
                      ? "rgba(16, 185, 129, 0.1)"
                      : "rgba(244, 63, 94, 0.1)",
                  color:
                    taxMarried["Total Tax"] < taxMFSCombined["Total Tax"]
                      ? "success.light"
                      : "error.light",
                }}
              >
                <Typography variant="subtitle1" fontWeight="bold">
                  {taxMarried["Total Tax"] < taxMFSCombined["Total Tax"]
                    ? "Joint Filing is Estimated to be More Beneficial"
                    : "Separate Filing may lower estimated liability"}
                </Typography>
                <Typography variant="body2">
                  Difference: $
                  {Math.abs(
                    taxMarried["Total Tax"] - taxMFSCombined["Total Tax"],
                  ).toLocaleString(undefined, { maximumFractionDigits: 0 })}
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
              ⚠️ Important MFS Warnings
            </Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              Even if the math above shows a lower tax available with MFS,
              filing separately typically disqualifies you from major tax
              benefits, including:
            </Typography>
            <ul style={{ margin: 0, paddingLeft: "20px" }}>
              <li>
                <Typography variant="body2">
                  Premium Tax Credit (marketplace insurance)
                </Typography>
              </li>
              <li>
                <Typography variant="body2">
                  Student Loan Interest deduction
                </Typography>
              </li>
              <li>
                <Typography variant="body2">
                  Education credits (AOTC/LLC)
                </Typography>
              </li>
              <li>
                <Typography variant="body2">
                  Child and Dependent Care Credit (usually)
                </Typography>
              </li>
              <li>
                <Typography variant="body2">
                  Roth IRA contributions (income limit often $0)
                </Typography>
              </li>
            </ul>
          </Paper>
        </Grid>
      </Grid>

      {/* Detailed Breakdown Table (Separate vs Joint) */}
      <Box component="section">
        <Typography variant="h6" sx={{ mb: 2, px: 1, fontWeight: 600 }}>
          Detailed Breakdown (MFS vs MFJ)
        </Typography>
        <TableContainer
          component={Paper}
          elevation={0}
          variant="outlined"
          sx={{ borderRadius: 1, overflow: "hidden" }}
        >
          <Table aria-label="mfs comparison table" size="medium">
            <TableHead>
              <TableRow sx={{ bgcolor: "action.hover" }}>
                <TableCell sx={{ fontWeight: 700 }}>Tax Category</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  Separately (Combined MFS)
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  Jointly (MFJ)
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
                        {key}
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
                        {diff > 0 ? "+" : ""}
                        {Math.round(diff) === 0 ? "-" : "$"}
                        {Math.round(diff) !== 0 &&
                          diff.toLocaleString(undefined, {
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 0,
                          })}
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
