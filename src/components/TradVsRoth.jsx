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
  Alert,
  Button,
  Paper,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { ExpandMore as ExpandMoreIcon, Timeline } from "@mui/icons-material";
import { Line } from "react-chartjs-2";
import { DARK_CHART_THEME } from "../utils/chartConfig";
import {
  FilingStatusEnum,
  FILING_STATUS_VALUES,
  STATE_JURISDICTIONS,
  STATE_VALUES,
} from "../constants";
import {
  AccountTypeEnum,
  CONTRIBUTION_LIMITS,
} from "../data/retirementAccountData";
import {
  checkEligibility,
  compareTradVsRoth,
  rothValueAtYear,
  traditionalValueAtYear,
  ASSUMED_INFLATION,
  WITHDRAWAL_YEARS,
} from "../utils/tradVsRoth";
import {
  useUrlState,
  numberParam,
  enumParam,
  booleanParam,
} from "./common/useUrlState";
import { usePageMeta } from "./common/usePageMeta";
import { InputSection } from "./common/InputSection";
import { ResultCard } from "./common/ResultCard";
import { CHART_COLORS } from "../constants/colors";
import { TaxYearPicker } from "./common/TaxYearPicker";
import { useTaxYear } from "./common/useTaxYear";
import { AwaitingFiguresNote } from "./common/AwaitingFiguresNote";
import { ShareButton } from "./common/ShareButton";
import { formatCompactCurrency, formatCurrency } from "../utils/formatters";

const NO_STATE = "none";
const SAME_STATE = "same";

const ACCOUNT_TYPES = Object.values(AccountTypeEnum);

/** Contribution and income limits that could rule out this comparison. */
const EligibilityAlerts = ({ eligibility, accountType, amount, taxYear }) => {
  const { limit, roth, deduction, spouseDeduction } = eligibility;
  const { base, most } = CONTRIBUTION_LIMITS[taxYear][accountType];
  const messages = [];
  if (limit === "over") {
    messages.push(
      `${formatCurrency(amount)} is over the ${taxYear} limit of ${formatCurrency(base)}, or up to ${formatCurrency(most)} with age-based extras.`,
    );
  } else if (limit === "age") {
    messages.push(
      `${formatCurrency(amount)} is over the ${taxYear} limit of ${formatCurrency(base)}. You need to be 50 or older to put in more.`,
    );
  }
  if (roth !== "full") {
    messages.push(
      roth === "none"
        ? "Your income is too high to put money directly in a Roth IRA."
        : "At your income, you can put only part of the limit in a Roth IRA.",
    );
  }
  if (deduction !== "full") {
    const canDeduct = (status) =>
      status === "none"
        ? "can't deduct a Traditional IRA contribution"
        : "can deduct only part of a Traditional IRA contribution";
    messages.push(
      `At your income, you ${canDeduct(deduction)} if you have a retirement plan at work.` +
        (spouseDeduction === "full"
          ? ""
          : ` You ${canDeduct(spouseDeduction)} if only your spouse has one.`) +
        " The result assumes a full deduction.",
    );
  }
  return messages.map((message) => (
    <Alert key={message} severity="warning" sx={{ mt: 1 }}>
      {message}
    </Alert>
  ));
};

const StateSelect = ({ label, value, onChange, firstOptions, helperText }) => (
  <TextField
    select
    label={label}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    fullWidth
    helperText={helperText}
  >
    {[...firstOptions, ...STATE_JURISDICTIONS].map(({ name, readable }) => (
      <MenuItem key={name} value={name}>
        {readable}
      </MenuItem>
    ))}
  </TextField>
);

export const TradVsRoth = ({ searchParams, setSearchParams, showSnackbar }) => {
  usePageMeta({
    title: "Traditional vs Roth",
    description:
      "See whether a Traditional or Roth contribution leaves you with more to spend in retirement.",
  });

  const { taxYear, setTaxYear, url } = useTaxYear({
    searchParams,
    setSearchParams,
  });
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
  const [currentState, setCurrentState] = useUrlState(
    url,
    "currentState",
    enumParam([NO_STATE, ...STATE_VALUES], NO_STATE),
  );
  const [retirementState, setRetirementState] = useUrlState(
    url,
    "retirementState",
    enumParam([SAME_STATE, NO_STATE, ...STATE_VALUES], SAME_STATE),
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

  const [atContributionLimit, setAtContributionLimit] = useUrlState(
    url,
    "atContributionLimit",
    booleanParam(true),
  );

  const [accountType, setAccountType] = useUrlState(
    url,
    "accountType",
    enumParam(
      ACCOUNT_TYPES.map(({ name }) => name),
      AccountTypeEnum.IRA.name,
    ),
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
  // Null until it is typed in; the rate is then worked out from income.
  const [customGainsRate, setCustomGainsRate] = useUrlState(
    url,
    "capitalGainsRate",
    numberParam(null, { min: 0, max: 100 }),
  );

  const results = useMemo(() => {
    const stateOrNull = (state) => (state === NO_STATE ? null : state);
    return compareTradVsRoth({
      taxYear,
      taxInputMode,
      currentIncome,
      retirementIncome,
      filingStatus,
      currentState: stateOrNull(currentState),
      retirementState: stateOrNull(
        retirementState === SAME_STATE ? currentState : retirementState,
      ),
      customCurrentRate,
      customFutureRate,
      investmentAmount,
      atContributionLimit,
      annualReturn,
      yearsToGrow,
      capitalGainsRate: customGainsRate,
    });
  }, [
    taxYear,
    taxInputMode,
    currentIncome,
    retirementIncome,
    filingStatus,
    currentState,
    retirementState,
    customCurrentRate,
    customFutureRate,
    investmentAmount,
    atContributionLimit,
    annualReturn,
    yearsToGrow,
    customGainsRate,
  ]);

  const eligibility = checkEligibility({
    taxYear,
    accountType,
    filingStatus,
    income: taxInputMode === "income" ? currentIncome : null,
    rothContribution: investmentAmount,
    traditionalContribution: results.traditionalContribution,
  });
  const contributionLimits = CONTRIBUTION_LIMITS[taxYear][accountType];

  const isTied = results.higherValueStrategy === "Equal";
  const resultTitle = isTied
    ? "Both come out the same"
    : `${results.higherValueStrategy} comes out ahead`;
  const resultLabel = isTied
    ? "You'd have the same amount either way"
    : `${formatCurrency(results.difference)} more than ${results.higherValueStrategy === "Roth" ? "Traditional" : "Roth"}`;
  // On phones the result card sits below every input.
  const showsResultBar = useMediaQuery(useTheme().breakpoints.down("md"));

  const chartData = useMemo(() => {
    const safeYears = Math.min(100, Math.max(0, Math.floor(yearsToGrow)));
    const labels = Array.from({ length: safeYears + 1 }, (_, i) => i);

    const tradData = labels.map(
      (year) =>
        traditionalValueAtYear({
          contribution: results.traditionalContribution,
          annualReturn,
          years: year,
          futureRate: results.futureRate,
          brokeragePrincipal: results.brokeragePrincipal,
          capitalGainsRate: results.capitalGainsRate,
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
              ? "Traditional + savings"
              : "Traditional",
          data: tradData,
          borderColor: `rgb(${CHART_COLORS["Federal Income Tax"]})`,
          backgroundColor: `rgb(${CHART_COLORS["Federal Income Tax"]})`,
          borderWidth: 3,
          // Dashed so that Roth shows through where the lines overlap.
          borderDash: [8, 6],
          pointRadius: 0,
        },
        {
          label: "Roth",
          data: rothData,
          borderColor: `rgb(${CHART_COLORS["Social Security Tax"]})`,
          backgroundColor: `rgb(${CHART_COLORS["Social Security Tax"]})`,
          borderWidth: 3,
          pointRadius: 0,
        },
      ],
    };
  }, [
    yearsToGrow,
    annualReturn,
    investmentAmount,
    results.traditionalContribution,
    results.futureRate,
    results.brokeragePrincipal,
    results.capitalGainsRate,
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
          text: ["What you'd have after tax,", "in today's dollars"],
          color: DARK_CHART_THEME.titleColor,
          font: { size: 16 },
        },
        legend: {
          labels: {
            color: DARK_CHART_THEME.textColor,
            usePointStyle: true,
            pointStyle: "line",
          },
        },
        tooltip: {
          callbacks: {
            label: (context) =>
              `${context.dataset.label}: ${formatCurrency(context.raw)}`,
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
          ticks: {
            color: DARK_CHART_THEME.tickColor,
            callback: formatCompactCurrency,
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
              <TaxYearPicker taxYear={taxYear} onChange={setTaxYear} />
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
            from a Traditional account (taxed when you withdraw) or a Roth
            account (taxed before you contribute). Both cost you the same
            take-home pay today. The result depends mostly on your tax rate now
            and in retirement.
          </Typography>
          <Typography sx={{ mb: 2 }}>
            <strong>Making it a fair comparison.</strong> Take $7,500 put into a
            Roth at a 24% tax rate. You earn about $9,868 and pay $2,368 in tax
            first. With the same $9,868, a Traditional saver can do one of two
            things:
          </Typography>
          <ul>
            <li>
              <Typography>
                <strong>With room under the limit:</strong> Put all $9,868 in
                the Traditional account. If your tax rate never changes, this
                ties with Roth.
              </Typography>
            </li>
            <li>
              <Typography>
                <strong>At the limit:</strong> Put in $7,500, which cuts this
                year's tax by $1,800, and invest that $1,800 in a taxable
                brokerage account. Tax on its gains gives Roth a small edge.
              </Typography>
            </li>
          </ul>

          <Typography sx={{ mt: 1 }}>
            <strong>How are the tax rates worked out?</strong>
            <br />
            &bull; <strong>Now:</strong> The tax you save by taking the
            contribution off the top of your income. It can span two brackets.
            <br />
            &bull; <strong>In retirement:</strong> The tax on withdrawals spread
            evenly over {WITHDRAWAL_YEARS} years, on top of your other
            retirement income. It assumes you are 65 or older, as is your spouse
            if you file jointly, and so get a larger federal standard deduction.
            It leaves out the $6,000 senior deduction, which ends after 2028.
            <br />
            &bull; <strong>State tax:</strong> Illinois, Iowa, Mississippi and
            Pennsylvania don't tax retirement income. Other states' partial
            breaks aren't included. Pennsylvania also taxes contributions up
            front. A few states, such as New Jersey, do that for IRAs but not
            401(k)s, which this tool doesn't separate.
          </Typography>
          <Typography sx={{ mt: 1 }}>
            <strong>Can you use both accounts?</strong>
            <br />
            Income limits can reduce or rule out Roth IRA contributions, and the
            Traditional IRA deduction if you or your spouse has a plan at work.
            The page warns you when they might apply, treating your current
            income as your adjusted gross income. 401(k)s don't have these
            income limits.
          </Typography>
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
            <br />
            &bull; <strong>Capital gains:</strong> You owe tax on the full gain,
            including the part that is only inflation. The tool assumes{" "}
            {ASSUMED_INFLATION * 100}% inflation for this.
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
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <StateSelect
                      label="State now"
                      value={currentState}
                      onChange={setCurrentState}
                      firstOptions={[
                        { name: NO_STATE, readable: "Leave out state tax" },
                      ]}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <StateSelect
                      label="State in retirement"
                      value={retirementState}
                      onChange={setRetirementState}
                      firstOptions={[
                        { name: SAME_STATE, readable: "Same as now" },
                        { name: NO_STATE, readable: "Leave out state tax" },
                      ]}
                    />
                  </Grid>
                  <Grid
                    size={{ xs: 12 }}
                    sx={{ "&:empty": { display: "none" } }}
                  >
                    <AwaitingFiguresNote
                      states={[currentState, retirementState]}
                      taxYear={taxYear}
                    />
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
                  <Grid size={{ xs: 12 }}>
                    <Typography variant="caption" color="text.secondary">
                      Use your federal and state rates added together.
                    </Typography>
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

              <Grid size={{ xs: 12 }}>
                <TextField
                  select
                  label="Account type"
                  value={accountType}
                  onChange={(e) => setAccountType(e.target.value)}
                  fullWidth
                >
                  {ACCOUNT_TYPES.map(({ name, readable }) => (
                    <MenuItem key={name} value={name}>
                      {readable}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, sm: 12 }}>
                <NumberField
                  label="Roth contribution"
                  value={investmentAmount}
                  onValueChange={setInvestmentAmount}
                  min={0}
                  fullWidth
                  inputProps={{ step: 100 }}
                  helperText="A single contribution, left to grow. The Traditional side costs you the same take-home pay."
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
                  <FormControlLabel
                    control={
                      <Switch
                        checked={atContributionLimit}
                        onChange={(e) =>
                          setAtContributionLimit(e.target.checked)
                        }
                      />
                    }
                    label="I'm contributing the maximum"
                  />
                  <Typography
                    variant="caption"
                    display="block"
                    color="textSecondary"
                    gutterBottom
                  >
                    {taxYear} limit: {formatCurrency(contributionLimits.base)},
                    or {formatCurrency(contributionLimits.from50)} from age 50.
                  </Typography>
                  <Typography
                    variant="caption"
                    display="block"
                    color="textSecondary"
                    gutterBottom
                  >
                    {atContributionLimit
                      ? `A Traditional contribution of ${formatCurrency(results.traditionalContribution)} cuts this year's tax by ${formatCurrency(results.taxSavings)}. The tool assumes you invest that in a taxable brokerage account.`
                      : `The tax savings let you put ${formatCurrency(results.traditionalContribution)} in a Traditional account for the same take-home pay.`}
                  </Typography>
                  {atContributionLimit && (
                    <NumberField
                      label="Capital gains tax rate (%)"
                      value={results.capitalGainsRate}
                      onValueChange={setCustomGainsRate}
                      min={0}
                      max={100}
                      fullWidth
                      size="small"
                      sx={{ mt: 1 }}
                      helperText={
                        customGainsRate === null && taxInputMode === "income"
                          ? "Estimated from your retirement income and state"
                          : undefined
                      }
                    />
                  )}
                  {atContributionLimit &&
                    customGainsRate !== null &&
                    taxInputMode === "income" && (
                      <Button
                        size="small"
                        onClick={() => setCustomGainsRate(null)}
                      >
                        Use the estimated rate
                      </Button>
                    )}
                </Box>
                <EligibilityAlerts
                  taxYear={taxYear}
                  eligibility={eligibility}
                  accountType={accountType}
                  amount={Math.max(
                    investmentAmount,
                    results.traditionalContribution,
                  )}
                />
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
          {showsResultBar && (
            <Paper
              role="status"
              elevation={8}
              sx={{
                position: "sticky",
                bottom: 8,
                zIndex: 1,
                mt: 1,
                px: 2,
                py: 1,
                textAlign: "center",
                border: "1px solid rgba(212, 175, 87, 0.4)",
              }}
            >
              <Typography variant="subtitle2" color="primary">
                {resultTitle}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {resultLabel}
              </Typography>
            </Paper>
          )}
        </Grid>

        <Grid size={{ xs: 12, md: 7 }}>
          <Box sx={{ position: "sticky", top: "1rem" }}>
            <ResultCard
              title={resultTitle}
              icon={<Timeline />}
              value={
                results.higherValueStrategy === "Traditional"
                  ? results.tradFutureNet
                  : results.rothFutureNet
              }
              subtitle={`Value after tax in ${yearsToGrow} ${yearsToGrow === 1 ? "year" : "years"}`}
              label={resultLabel}
            >
              <Grid container spacing={2} sx={{ mt: 1, mb: 2 }}>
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
                      {(results.currentRate * 100).toFixed(1)}%
                    </Typography>
                    <Typography variant="caption">
                      Tax rate on contribution
                    </Typography>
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
                    <Typography variant="caption">
                      Tax rate on withdrawals
                    </Typography>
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
