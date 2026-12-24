import React, { useMemo } from "react";
import { Bar } from "react-chartjs-2";
import { DARK_CHART_THEME } from "../../utils/chartConfig";
import { taxLabel } from "../../utils/taxLabel";
import { sumBreakdowns } from "../../utils/marriagePenalty";
import { formatCurrency, formatSignedCurrency } from "../../utils/formatters";
import { Grid, Box, Typography, Card, CardContent } from "@mui/material";
import { TaxComparisonTable } from "./TaxComparisonTable";
import { Favorite as ResultIcon } from "@mui/icons-material";

const CHART_FONT = "'Outfit', sans-serif";

const CHART_OPTIONS = {
  indexAxis: "y",
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: DARK_CHART_THEME.tooltipBg,
      titleFont: { family: CHART_FONT, size: 14 },
      bodyFont: { family: CHART_FONT, size: 13 },
      padding: 12,
      cornerRadius: 8,
      displayColors: false,
      callbacks: {
        label: ({ parsed }) => `${formatSignedCurrency(parsed.x)} when married`,
      },
    },
  },
  scales: {
    x: {
      grace: "5%",
      grid: {
        color: ({ tick }) =>
          tick?.value === 0
            ? DARK_CHART_THEME.tickColor
            : DARK_CHART_THEME.gridColor,
      },
      ticks: {
        color: DARK_CHART_THEME.tickColor,
        font: { family: CHART_FONT, size: 10 },
        // Few enough to fit on phones; skipping some could hide the $0 line.
        autoSkip: false,
        maxTicksLimit: 3,
        maxRotation: 0,
        callback: (value) => formatSignedCurrency(value),
      },
    },
    y: {
      grid: { display: false },
      ticks: {
        color: DARK_CHART_THEME.textColor,
        font: { family: CHART_FONT, size: 12 },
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

  const taxSingles = useMemo(() => sumBreakdowns(tax1, tax2), [tax1, tax2]);

  // Only the taxes that change: the rest would be empty rows.
  const chartData = useMemo(() => {
    const changes = Object.entries(taxDifference).filter(
      ([key, amount]) => key !== "Total Tax" && Math.round(amount) !== 0,
    );
    return {
      labels: changes.map(([key]) => taxLabel(key)),
      datasets: [
        {
          data: changes.map(([, amount]) => amount),
          backgroundColor: changes.map(
            ([, amount]) => `rgb(${OUTCOMES[Math.sign(amount)].rgb})`,
          ),
          borderRadius: 4,
          maxBarThickness: 24,
        },
      ],
    };
  }, [taxDifference]);
  const changeCount = chartData.labels.length;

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
              {formatCurrency(Math.abs(totalDifference))}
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
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Which taxes change
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mb: 2, mt: 0.5 }}
              >
                {changeCount > 0
                  ? "What each tax adds or saves when you're married. Bars to the right cost more, bars to the left cost less."
                  : "None. Each of your taxes is the same single or married."}
              </Typography>
              {changeCount > 0 && (
                <Box sx={{ height: Math.max(140, 60 + 44 * changeCount) }}>
                  <Bar
                    data={chartData}
                    options={CHART_OPTIONS}
                    aria-label="Change in each tax when married. The table below has the same numbers."
                  />
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <TaxComparisonTable
        other={taxSingles}
        joint={taxMarried}
        otherLabel="Two singles"
        ariaLabel="Tax as two single people vs married filing jointly"
      />
    </>
  );
}
