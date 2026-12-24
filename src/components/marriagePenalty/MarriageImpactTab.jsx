import React, { useMemo } from "react";
import { Bar } from "react-chartjs-2";
import { DARK_CHART_THEME } from "../../utils/chartConfig";
import { taxLabel } from "../../utils/taxLabel";
import { taxLayerColor } from "../../utils/taxLayerColor";
import { formatCurrency, formatSignedCurrency } from "../../utils/formatters";
import {
  Grid,
  Box,
  Typography,
  Card,
  CardContent,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
} from "@mui/material";
import { Favorite as ResultIcon } from "@mui/icons-material";

const CHART_OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: "bottom",
      labels: {
        color: DARK_CHART_THEME.textColor,
        font: { family: "'Outfit', sans-serif", size: 10 },
        usePointStyle: true,
        padding: 15,
      },
    },
    tooltip: {
      backgroundColor: DARK_CHART_THEME.tooltipBg,
      titleFont: { family: "'Outfit', sans-serif", size: 14 },
      bodyFont: { family: "'Outfit', sans-serif", size: 13 },
      padding: 12,
      cornerRadius: 8,
      callbacks: {
        label: (context) => {
          const label = context.dataset.label || "";
          const value = context.parsed.y || 0;
          return `${label}: ${formatCurrency(value, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        },
      },
    },
  },
  scales: {
    x: {
      stacked: true,
      grid: { display: false },
      ticks: {
        color: DARK_CHART_THEME.tickColor,
        font: { family: "'Outfit', sans-serif", size: 12 },
      },
    },
    y: {
      stacked: true,
      beginAtZero: true,
      grid: { color: DARK_CHART_THEME.gridColor },
      ticks: {
        color: DARK_CHART_THEME.tickColor,
        font: { family: "'Outfit', sans-serif" },
        callback: (value) => `$${value.toLocaleString()}`,
      },
    },
  },
};

// Keyed by the sign of the joint-minus-single difference in whole dollars.
const OUTCOMES = {
  1: {
    title: "Marriage penalty",
    detail:
      "You'd pay about this much more per year married filing jointly than as two single people.",
    color: "error.main",
    rgb: "244, 63, 94",
  },
  [-1]: {
    title: "Marriage bonus",
    detail:
      "You'd pay about this much less per year married filing jointly than as two single people.",
    color: "success.main",
    rgb: "16, 185, 129",
  },
  0: {
    title: "No penalty or bonus",
    detail:
      "You'd pay the same married filing jointly as you would as two single people.",
    color: "text.primary",
    rgb: "161, 161, 170",
  },
};

export function MarriageImpactTab({ tax1, tax2, taxMarried, taxDifference }) {
  const totalDifference = taxDifference["Total Tax"];
  const outcome =
    OUTCOMES[Math.sign(Math.round(totalDifference))] || OUTCOMES[0];

  const chartData = useMemo(
    () => ({
      labels: ["Two single people", "Married, filing jointly"],
      datasets: Object.keys(taxMarried)
        .filter((key) => key !== "Total Tax")
        .map((key) => ({
          label: taxLabel(key),
          data: [(tax1[key] || 0) + (tax2[key] || 0), taxMarried[key] || 0],
          backgroundColor: taxLayerColor(key),
          borderRadius: 4,
        })),
    }),
    [tax1, tax2, taxMarried],
  );

  return (
    <>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, md: 5, lg: 4 }}>
          <Box
            component="article"
            sx={{
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              p: 3,
              borderRadius: 1,
              textAlign: "center",
              bgcolor: `rgba(${outcome.rgb}, 0.05)`,
              border: `1px solid rgba(${outcome.rgb}, 0.2)`,
            }}
          >
            <ResultIcon
              sx={{
                fontSize: 48,
                mb: 2,
                mx: "auto",
                color: outcome.color,
                filter: "drop-shadow(0 0 8px rgba(0,0,0,0.1))",
              }}
            />
            <Typography
              variant="h6"
              sx={{
                color: "text.secondary",
                textTransform: "uppercase",
                letterSpacing: 1,
                fontSize: "0.75rem",
                fontWeight: 700,
                mb: 1,
              }}
            >
              Effect of being married
            </Typography>
            <Typography
              variant="h3"
              component="div"
              sx={{ fontWeight: 800, color: outcome.color, mb: 1 }}
            >
              $
              {Math.abs(totalDifference).toLocaleString(undefined, {
                maximumFractionDigits: 0,
              })}
            </Typography>
            <Typography
              variant="h5"
              sx={{ fontWeight: 600, color: "text.primary" }}
            >
              {outcome.title}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              {outcome.detail}
            </Typography>
          </Box>
        </Grid>

        <Grid size={{ xs: 12, md: 7, lg: 8 }}>
          <Card variant="outlined" sx={{ height: "100%" }}>
            <CardContent sx={{ height: "100%", p: 3 }}>
              <Typography
                variant="h6"
                sx={{
                  mb: 3,
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                }}
              >
                Your total tax, single and married
              </Typography>
              <Box sx={{ height: 260 }}>
                <Bar data={chartData} options={CHART_OPTIONS} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Detailed Breakdown Table (Single vs Joint) */}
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
          <Table
            aria-label="Tax as two single people vs married filing jointly"
            size="medium"
          >
            <TableHead>
              <TableRow sx={{ bgcolor: "action.hover" }}>
                <TableCell sx={{ fontWeight: 700 }}>Tax</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  Two single people
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  Married, filing jointly
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  Difference
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {Object.keys(taxMarried).map((key) => {
                const isTotal = key === "Total Tax";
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
                        {((tax1[key] || 0) + (tax2[key] || 0)).toLocaleString(
                          undefined,
                          {
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 0,
                          },
                        )}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body1">
                        $
                        {(taxMarried[key] || 0).toLocaleString(undefined, {
                          minimumFractionDigits: 0,
                          maximumFractionDigits: 0,
                        })}
                      </Typography>
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{
                        color:
                          OUTCOMES[Math.sign(Math.round(taxDifference[key]))]
                            ?.color,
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
                        {formatSignedCurrency(taxDifference[key])}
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
