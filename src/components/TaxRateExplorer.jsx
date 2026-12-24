import React, { useMemo } from "react";
import { NumberField } from "./common/NumberField";
import { Line } from "react-chartjs-2";
import { SOCIAL_SECURITY_WAGE_BASE_LIMIT } from "../constants/taxRates";
import {
  FilingStatusEnum,
  JurisdictionEnum,
  JurisdictionNameToEnum,
  FILING_STATUS_VALUES,
  STATE_VALUES,
  STATE_JURISDICTIONS,
} from "../constants";
import { calculateTax } from "../taxFunctions";
import { groupTaxes, taxRateSeries } from "../utils/taxRateExplorer";
import { useUrlState, numberParam, enumParam } from "./common/useUrlState";
import { useCityTax } from "./common/useCityTax";
import { CityTaxField } from "./common/CityTaxField";
import { usePageMeta } from "./common/usePageMeta";
import {
  RATE_CHART_PLUGINS,
  buildRateChartData,
  buildRateChartOptions,
} from "./taxRateExplorer/chart";
import { TaxSummary } from "./taxRateExplorer/TaxSummary";
import { TAX_CHART_PRESETS } from "../data/presetData.js";
import { PresetList } from "./PresetList.jsx";
import {
  Grid,
  Box,
  TextField,
  MenuItem,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Card,
} from "@mui/material";
import { ExpandMore as ExpandMoreIcon } from "@mui/icons-material";

import { TaxYearPicker } from "./common/TaxYearPicker";
import { useTaxYear } from "./common/useTaxYear";
import { AwaitingFiguresNote } from "./common/AwaitingFiguresNote";
import { ShareButton } from "./common/ShareButton";

/** The kinds of income the chart can vary, by `chartIncome` value. */
const CHART_INCOMES = {
  wages: {
    name: "wages",
    button: "Wages",
    caption: "Tax on your next dollar of wages",
  },
  gains: {
    name: "gains",
    button: "Long-term gains",
    caption: "Tax on your next dollar of long-term gains",
  },
};

export const TaxRateExplorer = ({
  searchParams,
  setSearchParams,
  showSnackbar,
}) => {
  usePageMeta({
    title: "Tax Rate Explorer",
    description:
      "See where your income goes, by tax, and how much tax takes from the next dollar you earn in any state.",
  });

  const { taxYear, setTaxYear, url } = useTaxYear({
    searchParams,
    setSearchParams,
  });
  const [filingStatus, setFilingStatus] = useUrlState(
    url,
    "filingStatus",
    enumParam(FILING_STATUS_VALUES, FilingStatusEnum.SINGLE.name),
  );
  const [ordinaryIncome, setOrdinaryIncome] = useUrlState(
    url,
    "ordinaryIncome",
    numberParam(250000, { min: 0 }),
  );
  const [spouseWages, setSpouseWages] = useUrlState(
    url,
    "spouseWages",
    numberParam(0, { min: 0 }),
  );
  const [shortTermCapitalGains, setShortTermCapitalGains] = useUrlState(
    url,
    "shortTermCapitalGains",
    numberParam(0, { min: 0 }),
  );
  const [longTermCapitalGains, setLongTermCapitalGains] = useUrlState(
    url,
    "longTermCapitalGains",
    numberParam(50000, { min: 0 }),
  );
  const [selectedState, setSelectedState] = useUrlState(
    url,
    "selectedState",
    enumParam(STATE_VALUES, JurisdictionEnum.WASHINGTON.name),
  );

  const {
    city,
    hasCities,
    fieldProps: cityFieldProps,
  } = useCityTax(url, selectedState, taxYear);

  const [chartIncome, setChartIncome] = useUrlState(
    url,
    "chartIncome",
    enumParam(Object.keys(CHART_INCOMES), "wages"),
  );
  const { name: incomeName, caption } = CHART_INCOMES[chartIncome];

  const isJoint = filingStatus === FilingStatusEnum.MARRIED_FILING_JOINTLY.name;
  const wagesLabel = isJoint ? "Your wages" : "Wages";
  const axisTitle =
    chartIncome === "gains" ? "Long-term capital gains" : wagesLabel;
  // Kept in the URL, but only counted on a joint return
  const spouseIncome = isJoint ? spouseWages : 0;
  const totalIncome =
    ordinaryIncome +
    spouseIncome +
    shortTermCapitalGains +
    longTermCapitalGains;
  const { groups, totalTax, rates, hasJumps, chartData, chartOptions } =
    useMemo(() => {
      const isGains = chartIncome === "gains";
      const income = isGains ? longTermCapitalGains : ordinaryIncome;
      // Tax with `amount` of the charted income and everything else as entered
      const taxAt = (amount) =>
        calculateTax({
          taxYear,
          jurisdiction: JurisdictionEnum.FEDERAL.name,
          filingStatus,
          // Listed apart because payroll taxes apply to each earner
          ordinaryIncome: {
            you: isGains ? ordinaryIncome : amount,
            spouse: spouseIncome,
          },
          shortTermCapitalGains,
          longTermCapitalGains: isGains ? amount : longTermCapitalGains,
          stateJurisdiction: selectedState,
          city,
        });
      const taxBreakdown = taxAt(income);
      const taxGroups = groupTaxes(
        taxBreakdown,
        JurisdictionNameToEnum[selectedState].readable,
      );
      const series = taxRateSeries({
        income,
        otherIncome: totalIncome - income,
        taxAt,
      });
      const { nextRates, jumps } = series;
      return {
        groups: taxGroups,
        totalTax: taxBreakdown["Total Tax"],
        rates: nextRates,
        hasJumps: jumps.length > 0,
        chartData: buildRateChartData({ ...series, groups: taxGroups }),
        chartOptions: buildRateChartOptions({
          marker: {
            income,
            rate: nextRates.reduce((sum, rate) => sum + rate, 0),
          },
          jumps,
          incomeName,
          axisTitle,
        }),
      };
    }, [
      taxYear,
      ordinaryIncome,
      spouseIncome,
      shortTermCapitalGains,
      longTermCapitalGains,
      totalIncome,
      filingStatus,
      selectedState,
      city,
      chartIncome,
      incomeName,
      axisTitle,
    ]);

  const hasTwoRows = hasCities || isJoint;
  const amountSize = {
    xs: 12,
    sm: isJoint ? 6 : 4,
    md: hasTwoRows ? (hasCities && isJoint ? 3 : 4) : 2.4,
  };

  return (
    <Box sx={{ flexGrow: 1, padding: { xs: 2, md: 3 } }}>
      {/* Tier 1: Header */}
      <Grid container spacing={2} alignItems="center" sx={{ mb: 4 }}>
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
            <Typography
              variant="h4"
              component="h1"
              sx={{ fontWeight: 800, letterSpacing: "-0.02em" }}
            >
              Tax Rate Explorer
            </Typography>
            <TaxYearPicker taxYear={taxYear} onChange={setTaxYear} />
          </Box>
          <Typography variant="body2" color="text.secondary">
            See where your income goes and what tax takes from the next dollar
            you earn
          </Typography>
        </Grid>
        <Grid>
          <ShareButton onCopy={showSnackbar} />
        </Grid>
      </Grid>

      {/* Tier 2: Input Ribbon */}
      <Card
        sx={{
          mb: 4,
          p: 2,
          background: "rgba(255, 255, 255, 0.03)",
          backdropFilter: "blur(12px)",
          border: "1px solid rgba(255, 255, 255, 0.08)",
        }}
      >
        <Box
          sx={{
            mb: 2,
            pb: 2,
            borderBottom: "1px solid rgba(255,255,255,0.05)",
            display: "flex",
            alignItems: "center",
            gap: 2,
            flexWrap: "wrap",
          }}
        >
          <Typography
            variant="caption"
            sx={{ fontWeight: 700, color: "primary.main" }}
          >
            Try an example:
          </Typography>
          <PresetList
            presets={TAX_CHART_PRESETS}
            basePath="/tax-rate-explorer"
            sharedParams={{ year: taxYear }}
          />
        </Box>
        <Grid container spacing={2} alignItems="flex-start">
          <Grid size={{ xs: 12, sm: 6, md: hasTwoRows ? 4 : 2.4 }}>
            <TextField
              select
              label="Filing status"
              value={filingStatus}
              onChange={(e) => setFilingStatus(e.target.value)}
              fullWidth
              variant="filled"
              size="small"
            >
              {Object.values(FilingStatusEnum).map((option) => (
                <MenuItem key={option.name} value={option.name}>
                  {option.readable}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: hasTwoRows ? 4 : 2.4 }}>
            <TextField
              select
              label="State"
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              fullWidth
              variant="filled"
              size="small"
            >
              {STATE_JURISDICTIONS.map((state) => (
                <MenuItem key={state.name} value={state.name}>
                  {state.readable}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          {hasCities && (
            <Grid size={{ xs: 12, md: 4 }}>
              <CityTaxField {...cityFieldProps} />
            </Grid>
          )}
          <Grid size={amountSize}>
            <NumberField
              label={wagesLabel}
              value={ordinaryIncome}
              onValueChange={setOrdinaryIncome}
              min={0}
              fullWidth
              variant="filled"
              size="small"
              inputProps={{ step: 1000 }}
            />
          </Grid>
          {isJoint && (
            <Grid size={amountSize}>
              <NumberField
                label="Spouse's wages"
                value={spouseWages}
                onValueChange={setSpouseWages}
                min={0}
                fullWidth
                variant="filled"
                size="small"
                inputProps={{ step: 1000 }}
              />
            </Grid>
          )}
          <Grid size={amountSize}>
            <NumberField
              label="Short-term gains"
              value={shortTermCapitalGains}
              onValueChange={setShortTermCapitalGains}
              min={0}
              fullWidth
              variant="filled"
              size="small"
              inputProps={{ step: 1000 }}
            />
          </Grid>
          <Grid size={amountSize}>
            <NumberField
              label="Long-term gains"
              value={longTermCapitalGains}
              onValueChange={setLongTermCapitalGains}
              min={0}
              fullWidth
              variant="filled"
              size="small"
              inputProps={{ step: 1000 }}
            />
          </Grid>
        </Grid>
        <AwaitingFiguresNote
          states={[selectedState]}
          taxYear={taxYear}
          sx={{ mt: 2 }}
        />
      </Card>

      {/* Tier 3: Analysis Area */}
      <Card
        sx={{
          p: { xs: 2, sm: 3 },
          background: "rgba(255, 255, 255, 0.02)",
          border: "1px solid rgba(255, 255, 255, 0.05)",
        }}
      >
        <Grid container spacing={{ xs: 3, lg: 5 }}>
          <Grid size={{ xs: 12, lg: 4 }}>
            <TaxSummary
              totalIncome={totalIncome}
              totalTax={totalTax}
              groups={groups}
              rates={rates}
              incomeName={incomeName}
            />
          </Grid>
          <Grid size={{ xs: 12, lg: 8 }}>
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1.5,
                mb: 1.5,
              }}
            >
              <Typography component="h2" variant="body2" color="text.secondary">
                {caption}
              </Typography>
              <ToggleButtonGroup
                exclusive
                size="small"
                value={chartIncome}
                onChange={(_, value) => value && setChartIncome(value)}
                aria-label="Income on the chart"
              >
                {Object.entries(CHART_INCOMES).map(([value, { button }]) => (
                  <ToggleButton
                    key={value}
                    value={value}
                    sx={{ minHeight: 44, px: 2, textTransform: "none" }}
                  >
                    {button}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Box>
            <Box sx={{ position: "relative", height: { xs: 320, sm: 400 } }}>
              <Line
                data={chartData}
                options={chartOptions}
                plugins={RATE_CHART_PLUGINS}
                role="img"
                aria-label={`Share of the next dollar of ${incomeName} taken by each group of taxes, stacked, and average tax rate, by ${incomeName}`}
              />
            </Box>
            {hasJumps && (
              <Typography
                variant="caption"
                component="p"
                color="text.secondary"
                sx={{ mt: 1 }}
              >
                ▼ Tax jumps by a one-time amount at this income. Tap or point
                near it for the amount.
              </Typography>
            )}
          </Grid>
        </Grid>
      </Card>

      <Accordion sx={{ mt: 4 }}>
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          aria-controls="chart-explanation-content"
          id="chart-explanation-header"
        >
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            How this works
          </Typography>
        </AccordionSummary>
        <AccordionDetails sx={{ px: 3, pb: 4 }}>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            The summary shows your total tax. The chart shows how much of each
            extra dollar of wages, or of long-term gains, goes to tax, from zero
            to about twice your amount.
            <br />
            <br />
            Results assume you take the standard deduction, are under 65 and
            have no dependents. Wages means pay from a job. Pensions and
            retirement account withdrawals don&apos;t fit here, because they
            don&apos;t owe payroll tax.
            <br />
            <br />
            <a
              href="https://www.irs.gov/filing/federal-income-tax-rates-and-brackets"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "inherit" }}
            >
              Source: IRS federal income tax rates and brackets
            </a>
          </Typography>

          <Grid container spacing={4} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 700,
                  mb: 1,
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                }}
              >
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    bgcolor: "primary.main",
                  }}
                />
                Reading the chart
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                <strong>Stacked layers</strong> show your{" "}
                <strong>marginal rate</strong>: the tax on the next dollar of
                wages or long-term gains, with your other income held the same.
                The dashed line marks your income, and the dimmed part past it
                shows what earning more would cost. A small triangle marks an
                income where tax jumps by a one-time amount, such as when a
                credit ends. Rates above 70% are cut off.
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                <strong>Capital gains</strong> covers the federal tax on
                long-term gains, the 3.8% net investment income tax and
                Washington&apos;s gains tax. Other states tax gains with other
                income, so that part is in the state row. Short-term gains are
                taxed like wages, in the federal row.
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                <strong>The white line</strong> shows your{" "}
                <strong>average rate</strong>: total tax divided by total
                income, including gains.
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 700,
                  mb: 1,
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                }}
              >
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    bgcolor: "secondary.main",
                  }}
                />
                What changes your rate
              </Typography>
              <Typography
                component="div"
                variant="body2"
                color="text.secondary"
              >
                <ul style={{ paddingLeft: 20, margin: 0 }}>
                  <li>
                    <strong>Social Security cap:</strong> Social Security tax
                    stops after $
                    {SOCIAL_SECURITY_WAGE_BASE_LIMIT[taxYear].toLocaleString()}{" "}
                    in wages. Each spouse has their own cap.
                  </li>
                  <li>
                    <strong>Tax brackets:</strong> Most steps up in the chart
                    are new brackets. A higher rate applies only to the income
                    above the step.
                  </li>
                  <li>
                    <strong>Capital gains:</strong> Extra wages can push
                    long-term gains into a higher rate, which adds to the tax on
                    the next dollar.
                  </li>
                  <li>
                    <strong>Alternative minimum tax:</strong> A second way of
                    figuring federal tax, which you pay when it comes out
                    higher. Here that mostly happens with large long-term gains.
                    It&apos;s in the federal row.
                  </li>
                  <li>
                    <strong>City taxes:</strong> Some cities tax residents,
                    commuters or both. Living in one taxed city while working in
                    another isn't modeled.
                  </li>
                </ul>
              </Typography>
            </Grid>
          </Grid>
        </AccordionDetails>
      </Accordion>
    </Box>
  );
};
