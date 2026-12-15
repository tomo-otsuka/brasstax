import React, { useMemo } from "react";
import { Bar } from "react-chartjs-2";
import { DARK_CHART_THEME } from "../../utils/chartConfig";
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
          return `${label}: $${value.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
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

export function MarriageImpactTab({ tax1, tax2, taxMarried, taxDifference }) {
  const totalDifference = taxDifference["Total Tax"];
  const resultText =
    totalDifference >= 0 ? "Marriage Penalty" : "Marriage Bonus";
  const resultColor = totalDifference >= 0 ? "error.main" : "success.main";

  const chartData = useMemo(
    () => ({
      labels: ["Individually (Single)", "Jointly (MFJ)"],
      datasets: Object.keys(taxMarried)
        .filter((key) => key !== "Total Tax")
        .map((key, index) => {
          const colors = [
            "rgba(96, 165, 250, 0.85)", // Steel Blue
            "rgba(212, 175, 87, 0.85)", // Brushed Brass
            "rgba(251, 113, 133, 0.8)", // Soft Coral
            "rgba(79, 209, 197, 0.8)", // Slate Teal
            "rgba(52, 211, 153, 0.8)", // Emerald
          ];
          return {
            label: key,
            data: [(tax1[key] || 0) + (tax2[key] || 0), taxMarried[key] || 0],
            backgroundColor: colors[index % colors.length],
            borderRadius: 4,
          };
        }),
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
              bgcolor:
                totalDifference >= 0
                  ? "rgba(244, 63, 94, 0.05)"
                  : "rgba(16, 185, 129, 0.05)",
              border: "1px solid",
              borderColor:
                totalDifference >= 0
                  ? "rgba(244, 63, 94, 0.2)"
                  : "rgba(16, 185, 129, 0.2)",
            }}
          >
            <ResultIcon
              sx={{
                fontSize: 48,
                mb: 2,
                mx: "auto",
                color: resultColor,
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
              Resulting Impact
            </Typography>
            <Typography
              variant="h3"
              component="div"
              sx={{ fontWeight: 800, color: resultColor, mb: 1 }}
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
              {resultText}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              {totalDifference >= 0
                ? "Estimated combined tax liability is higher filing Jointly than as Single individuals."
                : "Estimated combined tax liability is lower filing Jointly than as Single individuals."}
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
                Visual Comparison{" "}
                <Typography variant="caption" color="text.secondary">
                  (Individually vs Jointly)
                </Typography>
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
          Detailed Breakdown
        </Typography>
        <TableContainer
          component={Paper}
          elevation={0}
          variant="outlined"
          sx={{ borderRadius: 1, overflow: "hidden" }}
        >
          <Table aria-label="tax comparison table" size="medium">
            <TableHead>
              <TableRow sx={{ bgcolor: "action.hover" }}>
                <TableCell sx={{ fontWeight: 700 }}>Tax Category</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  Individually (Single)
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  Jointly (MFJ)
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  Impact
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
                        {key}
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
                          taxDifference[key] > 0
                            ? "error.main"
                            : "success.main",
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
                        {taxDifference[key] > 0 ? "+" : ""}$
                        {taxDifference[key].toLocaleString(undefined, {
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
