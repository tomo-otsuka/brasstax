import React, { useMemo } from "react";
import { NumberField } from "./common/NumberField";
import {
  Box,
  Typography,
  TextField,
  MenuItem,
  Grid,
  Slider,
  Paper,
} from "@mui/material";
import { Bar } from "react-chartjs-2";
import { DARK_CHART_THEME } from "../utils/chartConfig";
import { formatCurrency } from "../utils/formatters";
import {
  analyzeBonus,
  SUPPLEMENTAL_THRESHOLD,
} from "../utils/bonusWithholding";
import { FilingStatusEnum, FILING_STATUS_VALUES } from "../constants";
import { useUrlState, numberParam, enumParam } from "./common/useUrlState";
import { usePageMeta } from "./common/usePageMeta";
import { TaxYearBadge } from "./common/TaxYearBadge";
import { ShareButton } from "./common/ShareButton";

const CENTS = { minimumFractionDigits: 2, maximumFractionDigits: 2 };

export function BonusTruth({
  searchParams,
  setSearchParams,
  showSnackbar,
} = {}) {
  usePageMeta({
    title: "Bonus Truth",
    description:
      "See how much federal income tax you actually owe on a bonus, and whether the amount withheld means a refund or a bill.",
  });

  const url = { searchParams, setSearchParams };
  const [annualSalary, setAnnualSalary] = useUrlState(
    url,
    "annualSalary",
    numberParam(75000, { min: 0 }),
  );
  const [bonusAmount, setBonusAmount] = useUrlState(
    url,
    "bonusAmount",
    numberParam(5000, { min: 0 }),
  );
  const [filingStatus, setFilingStatus] = useUrlState(
    url,
    "filingStatus",
    enumParam(FILING_STATUS_VALUES, FilingStatusEnum.SINGLE.name),
  );

  const results = useMemo(
    () => analyzeBonus({ annualSalary, bonusAmount, filingStatus }),
    [annualSalary, bonusAmount, filingStatus],
  );

  const hasBonus = bonusAmount > 0;
  const withheldRate = hasBonus
    ? ((results.withheldOnBonus / bonusAmount) * 100).toFixed(1)
    : null;
  const isExact = Math.abs(results.difference) < 0.01;
  const isRefund = !isExact && results.difference > 0;
  const absDifference = Math.abs(results.difference);

  const chartData = useMemo(
    () => ({
      labels: ["Federal income tax on your bonus"],
      datasets: [
        {
          label:
            bonusAmount > SUPPLEMENTAL_THRESHOLD
              ? "Withheld (22%, then 37% over $1M)"
              : "Withheld (flat 22%)",
          data: [results.withheldOnBonus],
          backgroundColor: "rgba(255, 99, 132, 0.7)",
        },
        {
          label: "What you actually owe",
          data: [results.actualTaxOnBonus],
          backgroundColor: "rgba(53, 162, 235, 0.7)",
        },
      ],
    }),
    [bonusAmount, results.withheldOnBonus, results.actualTaxOnBonus],
  );

  const chartOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "top",
          labels: {
            color: DARK_CHART_THEME.textColor,
          },
        },
        title: {
          display: true,
          text: "Withheld vs what you owe",
          color: DARK_CHART_THEME.titleColor,
        },
        tooltip: {
          callbacks: {
            label: function (context) {
              let label = context.dataset.label || "";
              if (label) {
                label += ": ";
              }
              if (context.parsed.y !== null) {
                label += formatCurrency(context.parsed.y, CENTS);
              }
              return label;
            },
          },
        },
      },
      scales: {
        x: {
          ticks: { color: DARK_CHART_THEME.tickColor },
          grid: { color: DARK_CHART_THEME.gridColor },
        },
        y: {
          beginAtZero: true,
          ticks: {
            color: DARK_CHART_THEME.tickColor,
            callback: function (value) {
              return "$" + value.toLocaleString();
            },
          },
          grid: { color: DARK_CHART_THEME.gridColor },
        },
      },
    }),
    [],
  );

  return (
    <Box sx={{ flexGrow: 1, padding: 2 }}>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid size="grow">
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                  flexWrap: "wrap",
                }}
              >
                <Typography
                  variant="h3"
                  component="h1"
                  sx={{
                    fontWeight: "bold",
                    background:
                      "linear-gradient(45deg, #FE6B8B 30%, #FF8E53 90%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  The Truth About Your Bonus
                </Typography>
                <TaxYearBadge />
              </Box>
            </Grid>
            <Grid>
              <ShareButton onCopy={showSnackbar} />
            </Grid>
          </Grid>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 2 }}>
            Your bonus is <strong>taxed as ordinary income</strong>, just like
            your salary. But employers can withhold federal income tax from it
            at a flat rate: 22% on the first $1M and 37% above that. That
            withholding is only a <em>prepayment</em> and ignores your tax
            bracket, so you may get some back or owe more when you file. Social
            Security and Medicare taxes are withheld separately and aren't
            included here.
          </Typography>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Paper elevation={4} sx={{ p: 4, borderRadius: 3 }}>
            <Typography variant="h6" gutterBottom fontWeight="600">
              Your details
            </Typography>
            <Box
              sx={{ display: "flex", flexDirection: "column", gap: 4, mt: 2 }}
            >
              <TextField
                label="Filing status"
                select
                value={filingStatus}
                onChange={(e) => setFilingStatus(e.target.value)}
                fullWidth
                variant="outlined"
              >
                {Object.values(FilingStatusEnum).map((status) => (
                  <MenuItem key={status.name} value={status.name}>
                    {status.readable}
                  </MenuItem>
                ))}
              </TextField>

              <Box>
                <Typography
                  gutterBottom
                  variant="subtitle2"
                  color="text.secondary"
                >
                  Annual salary
                </Typography>
                <Typography variant="h5" fontWeight="500" gutterBottom>
                  ${annualSalary.toLocaleString()}
                </Typography>
                <Slider
                  aria-label="Annual salary"
                  value={annualSalary}
                  min={0}
                  max={500000}
                  step={1000}
                  onChange={(e, val) => {
                    setAnnualSalary(val);
                  }}
                  sx={{ color: "primary.main" }}
                />
                <NumberField
                  value={annualSalary}
                  onValueChange={setAnnualSalary}
                  min={0}
                  size="small"
                  fullWidth
                  inputProps={{ "aria-label": "Annual salary" }}
                  InputProps={{ startAdornment: "$" }}
                />
              </Box>

              <Box>
                <Typography
                  gutterBottom
                  variant="subtitle2"
                  color="text.secondary"
                >
                  Bonus amount
                </Typography>
                <Typography variant="h5" fontWeight="500" gutterBottom>
                  ${bonusAmount.toLocaleString()}
                </Typography>
                <Slider
                  aria-label="Bonus amount"
                  value={bonusAmount}
                  min={0}
                  max={100000}
                  step={500}
                  onChange={(e, val) => {
                    setBonusAmount(val);
                  }}
                  sx={{ color: "secondary.main" }}
                />
                <NumberField
                  value={bonusAmount}
                  onValueChange={setBonusAmount}
                  min={0}
                  size="small"
                  fullWidth
                  inputProps={{ "aria-label": "Bonus amount" }}
                  InputProps={{ startAdornment: "$" }}
                />
              </Box>
            </Box>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 7 }}>
          <Grid container spacing={3}>
            {/* Hero Result Section */}
            <Grid size={{ xs: 12 }}>
              <Paper
                elevation={0}
                sx={{
                  p: 4,
                  borderRadius: 4,
                  borderLeft: `6px solid ${isExact ? "#60a5fa" : isRefund ? "#66bb6a" : "#ffa726"}`,
                  background: isExact
                    ? "rgba(96, 165, 250, 0.08)"
                    : isRefund
                      ? "rgba(102, 187, 106, 0.08)"
                      : "rgba(255, 167, 38, 0.08)",
                  backdropFilter: "blur(10px)",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <Box sx={{ position: "relative", zIndex: 1 }}>
                  <Typography
                    variant="overline"
                    sx={{
                      letterSpacing: 2,
                      fontWeight: "bold",
                      color: isExact
                        ? "#93c5fd"
                        : isRefund
                          ? "#81c784"
                          : "#ffb74d",
                    }}
                  >
                    {!hasBonus
                      ? "No bonus entered"
                      : isExact
                        ? "Exact match"
                        : isRefund
                          ? "Estimated refund"
                          : "Estimated tax bill"}
                  </Typography>
                  <Typography
                    variant="h3"
                    fontWeight="800"
                    sx={{
                      my: 1,
                      color: isExact
                        ? "#bfdbfe"
                        : isRefund
                          ? "#a5d6a7"
                          : "#ffcc80",
                    }}
                  >
                    {formatCurrency(absDifference, CENTS)}
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{ color: "text.secondary", maxWidth: "90%" }}
                  >
                    {!hasBonus
                      ? "Enter a bonus amount to compare its withholding with the tax it adds."
                      : isExact
                        ? `Your bonus is taxed at ${results.marginalRate.toFixed(1)}%, the same rate that was withheld. You won't owe more or get any back.`
                        : isRefund
                          ? `${withheldRate}% was withheld, but your bonus is taxed at only ${results.marginalRate.toFixed(1)}%. You'd usually get the difference back when you file.`
                          : `${withheldRate}% was withheld, but your bonus is taxed at ${results.marginalRate.toFixed(1)}%. You'd owe the difference when you file, unless your other withholding covers it.`}
                  </Typography>
                </Box>
                {/* Subtle background glow */}
                <Box
                  sx={{
                    position: "absolute",
                    top: -20,
                    right: -20,
                    width: 150,
                    height: 150,
                    borderRadius: "50%",
                    background: isExact
                      ? "rgba(96, 165, 250, 0.15)"
                      : isRefund
                        ? "rgba(102, 187, 106, 0.15)"
                        : "rgba(255, 167, 38, 0.15)",
                    filter: "blur(40px)",
                  }}
                />
              </Paper>
            </Grid>

            {/* Chart Section */}
            <Grid size={{ xs: 12 }}>
              <Paper elevation={2} sx={{ p: 3, borderRadius: 3 }}>
                <Box sx={{ height: 320 }}>
                  <Bar data={chartData} options={chartOptions} />
                </Box>
              </Paper>
            </Grid>

            {/* Math Breakdown */}
            <Grid size={{ xs: 12 }}>
              <Paper
                elevation={0}
                variant="outlined"
                sx={{ p: 3, borderRadius: 3, bgcolor: "background.paper" }}
              >
                <Typography variant="h6" gutterBottom fontWeight="bold">
                  How the numbers work
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="caption" color="text.secondary">
                      Withheld from your bonus
                    </Typography>
                    <Typography variant="h6">
                      {bonusAmount > SUPPLEMENTAL_THRESHOLD
                        ? "22%, then 37%"
                        : "Flat 22%"}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {bonusAmount > SUPPLEMENTAL_THRESHOLD ? (
                        <>
                          $1M at 22% + $
                          {(
                            bonusAmount - SUPPLEMENTAL_THRESHOLD
                          ).toLocaleString()}{" "}
                          at 37%
                        </>
                      ) : (
                        `22% of $${bonusAmount.toLocaleString()}`
                      )}
                      {" = "}
                      <strong>
                        {formatCurrency(results.withheldOnBonus, CENTS)}
                      </strong>
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="caption" color="text.secondary">
                      What you actually owe on it
                    </Typography>
                    <Typography variant="h6">
                      {results.marginalRate.toFixed(2)}% on average
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {results.marginalRate.toFixed(2)}% of $
                      {bonusAmount.toLocaleString()} ={" "}
                      <strong>
                        {formatCurrency(results.actualTaxOnBonus, CENTS)}
                      </strong>
                    </Typography>
                  </Grid>
                </Grid>
              </Paper>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );
}
