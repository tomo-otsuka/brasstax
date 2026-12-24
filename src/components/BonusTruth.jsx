import React, { useMemo, useState } from "react";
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
  bonusTaxByBracket,
  SUPPLEMENTAL_THRESHOLD,
} from "../utils/bonusWithholding";
import { FilingStatusEnum, FILING_STATUS_VALUES } from "../constants";
import { numberParam, enumParam } from "./common/useUrlState";
import { updateSearchParams } from "../utils/urlParams";
import { usePageMeta } from "./common/usePageMeta";
import { TaxYearPicker } from "./common/TaxYearPicker";
import { useTaxYear } from "./common/useTaxYear";
import { ShareButton } from "./common/ShareButton";

const CENTS = { minimumFractionDigits: 2, maximumFractionDigits: 2 };
const UP_TO_CENTS = { maximumFractionDigits: 2 };

const INPUT_KEYS = ["annualSalary", "bonusAmount", "filingStatus"];

/**
 * Links made before the starting example changed leave out any input that was
 * never edited, so a link with only some inputs still gets the old defaults.
 */
function readInputs(searchParams) {
  const isLink = INPUT_KEYS.some((key) => searchParams?.has(key));
  const [salary, bonus] = isLink ? [75000, 5000] : [60000, 10000];
  return {
    annualSalary: numberParam(salary, { min: 0 })(searchParams, "annualSalary"),
    bonusAmount: numberParam(bonus, { min: 0 })(searchParams, "bonusAmount"),
    filingStatus: enumParam(FILING_STATUS_VALUES, FilingStatusEnum.SINGLE.name)(
      searchParams,
      "filingStatus",
    ),
  };
}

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

  const { taxYear, setTaxYear, url } = useTaxYear({
    searchParams,
    setSearchParams,
  });
  const [inputs, setInputs] = useState(() => readInputs(searchParams));
  const { annualSalary, bonusAmount, filingStatus } = inputs;
  // Not useUrlState: every edit writes all three inputs, so new links never
  // depend on the defaults.
  const updateInputs = (changes) => {
    const next = { ...inputs, ...changes };
    setInputs(next);
    updateSearchParams(url.searchParams, url.setSearchParams, next);
  };

  const results = useMemo(
    () => analyzeBonus({ ...inputs, taxYear }),
    [inputs, taxYear],
  );
  const brackets = useMemo(
    () => bonusTaxByBracket({ ...inputs, taxYear }),
    [inputs, taxYear],
  );

  const hasBonus = bonusAmount > 0;
  const isOverThreshold = bonusAmount > SUPPLEMENTAL_THRESHOLD;
  // Compare whole dollars, so the result always matches the amounts shown.
  const withheld = Math.round(results.withheldOnBonus);
  const owed = Math.round(results.actualTaxOnBonus);
  const isExact = withheld === owed;
  const isRefund = withheld > owed;

  const isJoint = filingStatus === FilingStatusEnum.MARRIED_FILING_JOINTLY.name;
  const incomeLabel = isJoint
    ? "Household income before the bonus"
    : "Your income before the bonus";
  const incomeHelp = `${isJoint ? "Add both spouses' pay for the year" : "Your pay for the year"}, plus other income such as interest. Leave out pre-tax 401(k) contributions and long-term gains.`;

  const chartData = useMemo(
    () => ({
      labels: ["Federal income tax on your bonus"],
      datasets: [
        {
          label: "Withheld at the flat rate",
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
    [results.withheldOnBonus, results.actualTaxOnBonus],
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
                    fontSize: { xs: "1.8rem", sm: "3rem" },
                    background:
                      "linear-gradient(45deg, #FE6B8B 30%, #FF8E53 90%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  The Truth About Your Bonus
                </Typography>
                <TaxYearPicker taxYear={taxYear} onChange={setTaxYear} />
              </Box>
            </Grid>
            <Grid>
              <ShareButton onCopy={showSnackbar} />
            </Grid>
          </Grid>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 2 }}>
            Your bonus is <strong>taxed as ordinary income</strong>, just like
            your salary. But many employers withhold federal income tax from it
            at a flat 22%, whatever your tax bracket, so you may get some back
            or owe more when you file. Social Security, Medicare and state taxes
            aren't included here.
          </Typography>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Paper elevation={4} sx={{ p: { xs: 2.5, sm: 4 }, borderRadius: 3 }}>
            <Typography variant="h6" gutterBottom fontWeight="600">
              Your details
            </Typography>
            <Box
              sx={{ display: "flex", flexDirection: "column", gap: 3, mt: 2 }}
            >
              <TextField
                label="Filing status"
                select
                value={filingStatus}
                onChange={(e) => updateInputs({ filingStatus: e.target.value })}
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
                <NumberField
                  label={incomeLabel}
                  helperText={incomeHelp}
                  value={annualSalary}
                  onValueChange={(value) =>
                    updateInputs({ annualSalary: value })
                  }
                  min={0}
                  fullWidth
                  InputProps={{ startAdornment: "$" }}
                />
                <Slider
                  aria-label={incomeLabel}
                  value={annualSalary}
                  min={0}
                  max={500000}
                  step={1000}
                  onChange={(e, value) => updateInputs({ annualSalary: value })}
                  sx={{ color: "primary.main" }}
                />
              </Box>

              <Box>
                <NumberField
                  label="Bonus amount"
                  value={bonusAmount}
                  onValueChange={(value) =>
                    updateInputs({ bonusAmount: value })
                  }
                  min={0}
                  fullWidth
                  InputProps={{ startAdornment: "$" }}
                />
                <Slider
                  aria-label="Bonus amount"
                  value={bonusAmount}
                  min={0}
                  max={100000}
                  step={500}
                  onChange={(e, value) => updateInputs({ bonusAmount: value })}
                  sx={{ color: "secondary.main" }}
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
                  p: { xs: 3, sm: 4 },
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
                        ? "About even"
                        : isRefund
                          ? "Estimated refund"
                          : "Estimated tax bill"}
                  </Typography>
                  <Typography
                    variant="h3"
                    fontWeight="800"
                    sx={{
                      my: 1,
                      fontSize: { xs: "2.25rem", sm: "3rem" },
                      color: isExact
                        ? "#bfdbfe"
                        : isRefund
                          ? "#a5d6a7"
                          : "#ffcc80",
                    }}
                  >
                    {formatCurrency(Math.abs(withheld - owed))}
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{ color: "text.secondary", maxWidth: "90%" }}
                  >
                    {!hasBonus
                      ? "Enter a bonus amount to compare its withholding with the tax it adds."
                      : isExact
                        ? `If your employer uses the flat rate, about ${formatCurrency(withheld)} is withheld, which is what your bonus adds to your federal income tax. The bonus alone shouldn't change your refund or bill.`
                        : isRefund
                          ? `If your employer uses the flat rate, ${formatCurrency(withheld)} is withheld, but your bonus adds only ${formatCurrency(owed)} to your federal income tax. You'd usually get the difference back when you file.`
                          : `If your employer uses the flat rate, ${formatCurrency(withheld)} is withheld, but your bonus adds ${formatCurrency(owed)} to your federal income tax. You'd owe the difference when you file, unless your other withholding covers it.`}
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
                  <Bar
                    data={chartData}
                    options={chartOptions}
                    aria-label={`Bar chart: ${formatCurrency(withheld)} withheld at the flat rate, ${formatCurrency(owed)} actually owed`}
                  />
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
                      Withheld at the flat rate
                    </Typography>
                    <Typography variant="h6">
                      {formatCurrency(results.withheldOnBonus, CENTS)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {formatCurrency(
                        Math.min(bonusAmount, SUPPLEMENTAL_THRESHOLD),
                        UP_TO_CENTS,
                      )}{" "}
                      at 22%
                    </Typography>
                    {isOverThreshold && (
                      <Typography variant="body2" color="text.secondary">
                        {formatCurrency(
                          bonusAmount - SUPPLEMENTAL_THRESHOLD,
                          UP_TO_CENTS,
                        )}{" "}
                        at 37%
                      </Typography>
                    )}
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="caption" color="text.secondary">
                      What you actually owe on it
                    </Typography>
                    <Typography variant="h6">
                      {formatCurrency(results.actualTaxOnBonus, CENTS)}
                    </Typography>
                    {brackets.map(({ rate, amount, tax }) => (
                      <Typography
                        key={rate}
                        variant="body2"
                        color="text.secondary"
                      >
                        {rate === 0
                          ? `${formatCurrency(amount, UP_TO_CENTS)} covered by the standard deduction`
                          : `${formatCurrency(amount, UP_TO_CENTS)} at ${Math.round(rate * 100)}% = ${formatCurrency(tax, CENTS)}`}
                      </Typography>
                    ))}
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      If your employer doesn't use the flat rate
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Some employers add the bonus to a regular paycheck and
                      withhold based on your W-4, as if you earned that much
                      every pay period. That can take out much more or less than
                      22%. The tax you owe on the bonus stays the same. Only
                      your refund or bill changes.
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      When 37% is withheld
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      The 37% rate starts once your bonuses, commissions and
                      similar extra pay from one employer pass $1M in a calendar
                      year. This page counts only the bonus you enter, so expect
                      more to be withheld if earlier pay already used up some of
                      that $1M and this bonus takes you past it.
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
