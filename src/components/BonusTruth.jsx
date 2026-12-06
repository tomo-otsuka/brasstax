import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  TextField,
  MenuItem,
  Grid,
  Slider,
  Paper,
  Button,
} from "@mui/material";
import { Share } from "@mui/icons-material";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import { calculateTax } from "../taxFunctions";
import { FilingStatusEnum, JurisdictionEnum } from "../constants";
import { usePageMeta } from "./common/usePageMeta";
import { TaxYearBadge } from "./common/TaxYearBadge";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
);

const getNumericParam = (searchParams, paramName, defaultValue) => {
  const param = searchParams?.get(paramName);
  return param !== null && param !== undefined && param !== ""
    ? Number(param)
    : defaultValue;
};

export function BonusTruth({
  searchParams,
  setSearchParams,
  showSnackbar,
} = {}) {
  usePageMeta({
    title: "Bonus Tax Truth Calculator",
    description:
      "Understand how your bonus is actually taxed versus withheld, and discover if you will owe more or get a refund.",
  });

  const [annualSalary, setAnnualSalary] = useState(
    getNumericParam(searchParams, "annualSalary", 75000),
  );
  const [bonusAmount, setBonusAmount] = useState(
    getNumericParam(searchParams, "bonusAmount", 5000),
  );
  const [filingStatus, setFilingStatus] = useState(
    searchParams?.get("filingStatus") || FilingStatusEnum.SINGLE.name,
  );

  const [results, setResults] = useState(null);

  const updateSearchParams = (key, value) => {
    if (!searchParams || !setSearchParams) return;
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.set(key, value);
    setSearchParams(newSearchParams);
  };

  useEffect(() => {
    const safeSalary = Math.max(0, annualSalary);
    const safeBonus = Math.max(0, bonusAmount);

    // 1. Calculate Federal Income Tax on Salary ONLY (FICA is withheld separately on payroll)
    const taxOnSalaryResult = calculateTax({
      jurisdiction: JurisdictionEnum.FEDERAL.name,
      filingStatus,
      ordinaryIncome: safeSalary,
    });
    const taxOnSalary = taxOnSalaryResult["Federal Income Tax"];

    // 2. Calculate Federal Income Tax on Salary + Bonus
    const totalIncome = safeSalary + safeBonus;
    const taxOnTotalResult = calculateTax({
      jurisdiction: JurisdictionEnum.FEDERAL.name,
      filingStatus,
      ordinaryIncome: totalIncome,
    });
    const taxOnTotal = taxOnTotalResult["Federal Income Tax"];

    // 3. Marginal Income Tax on Bonus and Supplemental Withholding
    const actualTaxOnBonus = taxOnTotal - taxOnSalary;

    // IRS Supplemental Withholding: 22% for first $1M, 37% for anything over
    let withheldOnBonus = 0;
    if (safeBonus <= 1000000) {
      withheldOnBonus = safeBonus * 0.22;
    } else {
      withheldOnBonus = 1000000 * 0.22 + (safeBonus - 1000000) * 0.37;
    }

    const marginalRate =
      safeBonus > 0 ? (actualTaxOnBonus / safeBonus) * 100 : 0;
    const difference = withheldOnBonus - actualTaxOnBonus;

    setResults({
      actualTaxOnBonus,
      withheldOnBonus,
      marginalRate,
      difference,
    });
  }, [annualSalary, bonusAmount, filingStatus]);

  if (!results) return null;

  const isExact = Math.abs(results.difference) < 0.01;
  const isRefund = !isExact && results.difference > 0;
  const absDifference = Math.abs(results.difference);

  const chartData = {
    labels: ["Bonus Withholding vs Actual Federal Income Tax"],
    datasets: [
      {
        label:
          bonusAmount > 1000000
            ? "Withheld (22% / 37% Supplemental)"
            : "Withheld (22% Flat Rate)",
        data: [results.withheldOnBonus],
        backgroundColor: "rgba(255, 99, 132, 0.7)",
      },
      {
        label: "Actual Income Tax Liability (Marginal Rate)",
        data: [results.actualTaxOnBonus],
        backgroundColor: "rgba(53, 162, 235, 0.7)",
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: "top",
        labels: {
          color: "rgba(255, 255, 255, 0.8)",
        },
      },
      title: {
        display: true,
        text: "Where does the money go?",
        color: "rgba(255, 255, 255, 0.9)",
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            let label = context.dataset.label || "";
            if (label) {
              label += ": ";
            }
            if (context.parsed.y !== null) {
              label += new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
              }).format(context.parsed.y);
            }
            return label;
          },
        },
      },
    },
    scales: {
      x: {
        ticks: { color: "rgba(255, 255, 255, 0.6)" },
        grid: { color: "rgba(255, 255, 255, 0.1)" },
      },
      y: {
        beginAtZero: true,
        ticks: {
          color: "rgba(255, 255, 255, 0.6)",
          callback: function (value) {
            return "$" + value.toLocaleString();
          },
        },
        grid: { color: "rgba(255, 255, 255, 0.1)" },
      },
    },
  };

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
              <Button
                variant="outlined"
                startIcon={<Share />}
                onClick={() => {
                  navigator.clipboard?.writeText(window.location.href);
                  if (showSnackbar) showSnackbar();
                }}
              >
                Share
              </Button>
            </Grid>
          </Grid>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 2 }}>
            Your bonus is <strong>ultimately taxed as ordinary income</strong>,
            just like your regular salary. However, the IRS allows companies to
            withhold a flat rate (22% for the first $1M). Because this
            withholding is just a <em>prepayment</em> and doesn't account for
            your specific tax bracket, you often end up with a refund or a tax
            bill when you file. (Social Security and Medicare payroll taxes are
            withheld separately.)
          </Typography>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Paper elevation={4} sx={{ p: 4, borderRadius: 3 }}>
            <Typography variant="h6" gutterBottom fontWeight="600">
              Your Details
            </Typography>
            <Box
              sx={{ display: "flex", flexDirection: "column", gap: 4, mt: 2 }}
            >
              <TextField
                label="Filing Status"
                select
                value={filingStatus}
                onChange={(e) => {
                  setFilingStatus(e.target.value);
                  updateSearchParams("filingStatus", e.target.value);
                }}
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
                  Annual Salary
                </Typography>
                <Typography variant="h5" fontWeight="500" gutterBottom>
                  ${annualSalary.toLocaleString()}
                </Typography>
                <Slider
                  value={annualSalary}
                  min={0}
                  max={500000}
                  step={1000}
                  onChange={(e, val) => {
                    setAnnualSalary(val);
                    updateSearchParams("annualSalary", val);
                  }}
                  sx={{ color: "primary.main" }}
                />
                <TextField
                  type="number"
                  value={annualSalary}
                  onChange={(e) => {
                    setAnnualSalary(Number(e.target.value));
                    updateSearchParams("annualSalary", e.target.value);
                  }}
                  size="small"
                  fullWidth
                  InputProps={{ startAdornment: "$" }}
                />
              </Box>

              <Box>
                <Typography
                  gutterBottom
                  variant="subtitle2"
                  color="text.secondary"
                >
                  Bonus Amount
                </Typography>
                <Typography variant="h5" fontWeight="500" gutterBottom>
                  ${bonusAmount.toLocaleString()}
                </Typography>
                <Slider
                  value={bonusAmount}
                  min={0}
                  max={100000}
                  step={500}
                  onChange={(e, val) => {
                    setBonusAmount(val);
                    updateSearchParams("bonusAmount", val);
                  }}
                  sx={{ color: "secondary.main" }}
                />
                <TextField
                  type="number"
                  value={bonusAmount}
                  onChange={(e) => {
                    setBonusAmount(Number(e.target.value));
                    updateSearchParams("bonusAmount", e.target.value);
                  }}
                  size="small"
                  fullWidth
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
                    {isExact
                      ? "EXACT WITHHOLDING MATCH"
                      : isRefund
                        ? "ESTIMATED REFUND"
                        : "POTENTIAL TAX BILL"}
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
                    {new Intl.NumberFormat("en-US", {
                      style: "currency",
                      currency: "USD",
                    }).format(absDifference)}
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{ color: "text.secondary", maxWidth: "90%" }}
                  >
                    {isExact
                      ? `Your marginal federal income tax rate (${results.marginalRate.toFixed(1)}%) matches the 22% supplemental withholding rate.`
                      : isRefund
                        ? "Your effective marginal tax rate is lower than the 22% flat withholding. This difference is typically refunded when you file."
                        : `The 22% flat withholding is below your actual marginal rate of ${results.marginalRate.toFixed(1)}%. This indicates a potential estimated tax underpayment.`}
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
                  The Math Behind It
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="caption" color="text.secondary">
                      FEDERAL WITHHOLDING (PREPAYMENT)
                    </Typography>
                    <Typography variant="h6">
                      {bonusAmount > 1000000 ? "22% / 37% Flat" : "22% Flat"}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {bonusAmount > 1000000 ? (
                        <>
                          $1M at 22% + $
                          {(bonusAmount - 1000000).toLocaleString()} at 37%
                        </>
                      ) : (
                        `22% of $${bonusAmount.toLocaleString()}`
                      )}
                      {" = "}
                      <strong>
                        ${results.withheldOnBonus.toLocaleString()}
                      </strong>
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="caption" color="text.secondary">
                      ACTUAL MARGINAL TAX (FINAL COST)
                    </Typography>
                    <Typography variant="h6">
                      {results.marginalRate.toFixed(2)}% Bracket
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      of ${bonusAmount.toLocaleString()} ={" "}
                      <strong>
                        ${results.actualTaxOnBonus.toLocaleString()}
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
