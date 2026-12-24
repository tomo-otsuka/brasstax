import React, { useMemo } from "react";
import { NumberField } from "./common/NumberField";
import {
  Box,
  Grid,
  TextField,
  MenuItem,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  FormControlLabel,
  Switch,
  Divider,
} from "@mui/material";
import { ExpandMore as ExpandMoreIcon, Timeline } from "@mui/icons-material";
import { Line } from "react-chartjs-2";
import { DARK_CHART_THEME } from "../utils/chartConfig";
import { FilingStatusEnum, FILING_STATUS_VALUES } from "../constants";
import {
  compareTradVsRoth,
  rothValueAtYear,
  traditionalValueAtYear,
} from "../utils/tradVsRoth";
import { useUrlState, numberParam, enumParam } from "./common/useUrlState";
import { usePageMeta } from "./common/usePageMeta";
import { InputSection } from "./common/InputSection";
import { ResultCard } from "./common/ResultCard";
import { CHART_COLORS } from "../constants/colors";
import { TaxYearBadge } from "./common/TaxYearBadge";
import { ShareButton } from "./common/ShareButton";

export const TradVsRoth = ({ searchParams, setSearchParams, showSnackbar }) => {
  usePageMeta({
    title: "Traditional vs Roth",
    description:
      "See whether a Traditional or Roth contribution leaves you with more to spend in retirement.",
  });

  const url = { searchParams, setSearchParams };
  const [currentIncome, setCurrentIncome] = useUrlState(
    url,
    "currentIncome",
    numberParam(100000, { min: 0 }),
  );
  const [retirementIncome, setRetirementIncome] = useUrlState(
    url,
    "retirementIncome",
    numberParam(60000, { min: 0 }),
  );
  const [filingStatus, setFilingStatus] = useUrlState(
    url,
    "filingStatus",
    enumParam(FILING_STATUS_VALUES, FilingStatusEnum.SINGLE.name),
  );
  const [yearsToGrow, setYearsToGrow] = useUrlState(
    url,
    "yearsToGrow",
    numberParam(20, { min: 0, max: 100 }),
  );
  const [annualReturn, setAnnualReturn] = useUrlState(
    url,
    "annualReturn",
    numberParam(7, { min: -50, max: 50 }),
  );
  const [investmentAmount, setInvestmentAmount] = useUrlState(
    url,
    "investmentAmount",
    numberParam(7500, { min: 0 }),
  );

  const [taxInputMode, setTaxInputMode] = useUrlState(
    url,
    "taxInputMode",
    enumParam(["income", "rate"], "income"),
  );
  const [customCurrentRate, setCustomCurrentRate] = useUrlState(
    url,
    "currentRate",
    numberParam(24, { min: 0, max: 99 }),
  );
  const [customFutureRate, setCustomFutureRate] = useUrlState(
    url,
    "futureRate",
    numberParam(22, { min: 0, max: 100 }),
  );
  const [capitalGainsRate, setCapitalGainsRate] = useUrlState(
    url,
    "capitalGainsRate",
    numberParam(15, { min: 0, max: 100 }),
  );

  const results = useMemo(
    () =>
      compareTradVsRoth({
        taxInputMode,
        currentIncome,
        retirementIncome,
        filingStatus,
        customCurrentRate,
        customFutureRate,
        investmentAmount,
        annualReturn,
        yearsToGrow,
        capitalGainsRate,
      }),
    [
      currentIncome,
      retirementIncome,
      filingStatus,
      yearsToGrow,
      annualReturn,
      investmentAmount,
      taxInputMode,
      capitalGainsRate,
      customCurrentRate,
      customFutureRate,
    ],
  );

  const chartData = useMemo(() => {
    const safeYears = Math.min(100, Math.max(0, Math.floor(yearsToGrow)));
    const labels = Array.from({ length: safeYears + 1 }, (_, i) => i);

    const tradData = labels.map(
      (year) =>
        traditionalValueAtYear({
          investmentAmount,
          annualReturn,
          years: year,
          futureRate: results.futureRate,
          brokeragePrincipal: results.brokeragePrincipal,
          capitalGainsRate,
        }).total,
    );

    const rothData = labels.map((year) =>
      rothValueAtYear({ investmentAmount, annualReturn, years: year }),
    );

    return {
      labels,
      datasets: [
        {
          label:
            results.brokeragePrincipal > 0
              ? "Traditional + invested tax savings"
              : "Traditional (after tax)",
          data: tradData,
          borderColor: `rgb(${CHART_COLORS["Federal Income Tax"]})`,
          backgroundColor: `rgba(${CHART_COLORS["Federal Income Tax"]}, 0.15)`,
          borderWidth: 3,
          tension: 0.4,
          fill: true,
        },
        {
          label: "Roth (tax-free)",
          data: rothData,
          borderColor: `rgb(${CHART_COLORS["Social Security Tax"]})`,
          backgroundColor: `rgba(${CHART_COLORS["Social Security Tax"]}, 0.15)`,
          borderWidth: 3,
          tension: 0.4,
          fill: true,
        },
      ],
    };
  }, [
    yearsToGrow,
    annualReturn,
    investmentAmount,
    results.futureRate,
    results.brokeragePrincipal,
    capitalGainsRate,
  ]);

  const chartOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: "index",
        intersect: false,
      },
      plugins: {
        title: {
          display: true,
          text: "What you'd have after tax, in today's dollars",
          color: DARK_CHART_THEME.titleColor,
          font: { size: 16 },
        },
        legend: {
          labels: { color: DARK_CHART_THEME.textColor },
        },
        tooltip: {
          callbacks: {
            label: (context) =>
              `${context.dataset.label}: $${Math.round(context.raw).toLocaleString()}`,
          },
        },
      },
      scales: {
        x: {
          title: {
            display: true,
            text: "Years",
            color: DARK_CHART_THEME.textColor,
          },
          ticks: { color: DARK_CHART_THEME.tickColor },
          grid: { color: DARK_CHART_THEME.gridColor },
        },
        y: {
          title: {
            display: true,
            text: "Value after tax ($)",
            color: DARK_CHART_THEME.textColor,
          },
          ticks: {
            color: DARK_CHART_THEME.tickColor,
            callback: (value) => "$" + value.toLocaleString(),
          },
          grid: { color: DARK_CHART_THEME.gridColor },
        },
      },
    }),
    [],
  );

  return (
    <Box component="main" sx={{ flexGrow: 1, padding: 2 }}>
      <Box component="header">
        <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
          <Grid size="grow">
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                flexWrap: "wrap",
                columnGap: 2,
                rowGap: 1,
                mb: 1,
              }}
            >
              <Typography variant="h4" component="h1">
                Traditional vs Roth
              </Typography>
              <TaxYearBadge />
            </Box>
            <Typography variant="body2" color="text.secondary">
              See which account leaves you with more to spend in retirement
            </Typography>
          </Grid>
          <Grid>
            <ShareButton onCopy={showSnackbar} variant="contained" />
          </Grid>
        </Grid>
      </Box>

      <Accordion sx={{ mb: 2 }}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="h6">How this works</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Typography sx={{ mb: 2 }}>
            This tool compares what you could <strong>spend after tax</strong>{" "}
            if you put the same amount into a Traditional account (taxed when
            you withdraw) or a Roth account (taxed before you contribute). The
            result depends mostly on your marginal tax rate now and in
            retirement.
          </Typography>
          <Typography sx={{ mb: 2 }}>
            <strong>Making it a fair comparison.</strong> Take $7,500
            contributed at a 24% tax rate:
          </Typography>
          <ul>
            <li>
              <Typography>
                <strong>Roth:</strong> You earn about $9,868, pay the tax, and
                put in $7,500. It grows tax-free and you owe nothing when you
                withdraw.
              </Typography>
            </li>
            <li>
              <Typography>
                <strong>Traditional:</strong> You put in $7,500 before tax,
                which cuts this year's tax by $1,800. You pay tax when you
                withdraw.
                <br />
                To keep things even, the tool assumes you invest that $1,800 in
                a taxable brokerage account.
              </Typography>
            </li>
          </ul>

          <Typography sx={{ mt: 1 }}>
            <strong>What counts as retirement income?</strong>
            <br />
            Include only <strong>taxable</strong> income: pensions, other
            Traditional 401(k) or IRA withdrawals, and the taxable part of
            Social Security.
            <br />
            Leave out Roth withdrawals and money you take from savings, because
            they aren't taxed.
          </Typography>
          <Typography sx={{ mt: 1 }}>
            <strong>Why is there no inflation setting?</strong>
            <br />
            Everything is in <strong>today's dollars</strong>.
            <br />
            &bull; <strong>Current income:</strong> Use what you earn today.
            <br />
            &bull; <strong>Annual return:</strong> Use the return after
            inflation. If you expect 10% returns and 3% inflation, enter{" "}
            <strong>7%</strong>.
            <br />
            &bull; <strong>Tax brackets:</strong> The IRS adjusts them for
            inflation each year, so today's brackets are a reasonable stand-in
            for future ones.
          </Typography>
        </AccordionDetails>
      </Accordion>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 5 }}>
          <InputSection title="Your numbers">
            <Grid container spacing={2}>
              <Grid size={{ xs: 12 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={taxInputMode === "rate"}
                      onChange={(e) =>
                        setTaxInputMode(e.target.checked ? "rate" : "income")
                      }
                    />
                  }
                  label="Enter tax rates directly"
                />
              </Grid>

              {taxInputMode === "income" ? (
                <>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <NumberField
                      label="Current annual income"
                      value={currentIncome}
                      onValueChange={setCurrentIncome}
                      min={0}
                      fullWidth
                      inputProps={{ step: 1000 }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <NumberField
                      label="Other retirement income"
                      value={retirementIncome}
                      onValueChange={setRetirementIncome}
                      min={0}
                      fullWidth
                      inputProps={{ step: 1000 }}
                      helperText="Taxable income from other sources, such as a pension, in today's dollars. Sets your future tax rate."
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      select
                      label="Filing status"
                      value={filingStatus}
                      onChange={(e) => setFilingStatus(e.target.value)}
                      fullWidth
                    >
                      {Object.values(FilingStatusEnum).map((option) => (
                        <MenuItem key={option.name} value={option.name}>
                          {option.readable}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                </>
              ) : (
                <>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <NumberField
                      label="Current tax rate (%)"
                      value={customCurrentRate}
                      onValueChange={setCustomCurrentRate}
                      min={0}
                      max={99}
                      inputProps={{ step: 1 }}
                      fullWidth
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <NumberField
                      label="Future tax rate (%)"
                      value={customFutureRate}
                      onValueChange={setCustomFutureRate}
                      min={0}
                      max={100}
                      inputProps={{ step: 1 }}
                      fullWidth
                    />
                  </Grid>
                </>
              )}

              <Grid size={{ xs: 12 }}>
                <Divider sx={{ my: 1 }} />
                <Typography
                  variant="subtitle2"
                  color="primary"
                  sx={{ mt: 1, mb: 1 }}
                >
                  Investment details
                </Typography>
              </Grid>

              <Grid size={{ xs: 12, sm: 12 }}>
                <NumberField
                  label="Contribution amount"
                  value={investmentAmount}
                  onValueChange={setInvestmentAmount}
                  min={0}
                  fullWidth
                  inputProps={{ step: 100 }}
                  helperText="A single contribution, left to grow"
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Box
                  sx={{
                    p: 1.5,
                    bgcolor: "background.paper",
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 1,
                  }}
                >
                  <Typography
                    variant="caption"
                    display="block"
                    color="textSecondary"
                    gutterBottom
                  >
                    <strong>Investing the tax savings</strong>
                    <br />A Traditional contribution cuts this year's tax by $
                    {Math.round(results.brokeragePrincipal).toLocaleString()}.
                    The tool assumes you invest that in a taxable brokerage
                    account.
                  </Typography>
                  <NumberField
                    label="Capital gains tax rate (%)"
                    value={capitalGainsRate}
                    onValueChange={setCapitalGainsRate}
                    min={0}
                    max={100}
                    fullWidth
                    size="small"
                    sx={{ mt: 1 }}
                  />
                </Box>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <NumberField
                  label="Years to grow"
                  value={yearsToGrow}
                  onValueChange={setYearsToGrow}
                  min={0}
                  max={100}
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <NumberField
                  label="Annual return (%)"
                  value={annualReturn}
                  onValueChange={setAnnualReturn}
                  min={-50}
                  max={50}
                  fullWidth
                  inputProps={{ step: 0.1 }}
                  helperText="Return after inflation"
                />
              </Grid>
            </Grid>
          </InputSection>
        </Grid>

        <Grid size={{ xs: 12, md: 7 }}>
          <Box sx={{ position: "sticky", top: "1rem" }}>
            <ResultCard
              title={
                results.higherValueStrategy === "Equal"
                  ? "Both come out the same"
                  : `${results.higherValueStrategy} comes out ahead`
              }
              icon={<Timeline />}
              value={
                results.higherValueStrategy === "Traditional"
                  ? results.tradFutureNet
                  : results.rothFutureNet
              }
              subtitle={`Value after tax in ${yearsToGrow} ${yearsToGrow === 1 ? "year" : "years"}`}
              label={
                results.higherValueStrategy === "Equal"
                  ? "You'd have the same amount either way"
                  : `$${Math.round(results.difference).toLocaleString()} more than ${results.higherValueStrategy === "Roth" ? "Traditional" : "Roth"}`
              }
            >
              <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid size={{ xs: 6 }}>
                  <Box
                    sx={{
                      p: 1,
                      borderRadius: 1,
                      bgcolor: "rgba(255, 99, 132, 0.1)",
                      border: "1px solid rgba(255, 99, 132, 0.3)",
                    }}
                  >
                    <Typography variant="subtitle2" color="textSecondary">
                      Now
                    </Typography>
                    <Typography variant="h6">
                      {(results.currentMarginalRate * 100).toFixed(1)}%
                    </Typography>
                    <Typography variant="caption">Marginal tax rate</Typography>
                  </Box>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Box
                    sx={{
                      p: 1,
                      borderRadius: 1,
                      bgcolor: "rgba(75, 192, 192, 0.1)",
                      border: "1px solid rgba(75, 192, 192, 0.3)",
                    }}
                  >
                    <Typography variant="subtitle2" color="textSecondary">
                      In retirement
                    </Typography>
                    <Typography variant="h6">
                      {(results.futureRate * 100).toFixed(1)}%
                    </Typography>
                    <Typography variant="caption">Marginal tax rate</Typography>
                  </Box>
                </Grid>
              </Grid>

              <Box sx={{ height: 300 }}>
                <Line data={chartData} options={chartOptions} />
              </Box>
            </ResultCard>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};
