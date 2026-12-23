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
import {
  groupTaxes,
  nextDollarRates,
  taxRateSeries,
} from "../utils/taxRateExplorer";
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
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Card,
} from "@mui/material";
import { ExpandMore as ExpandMoreIcon } from "@mui/icons-material";

import { TaxYearBadge } from "./common/TaxYearBadge";
import { ShareButton } from "./common/ShareButton";

export const TaxRateExplorer = ({
  searchParams,
  setSearchParams,
  showSnackbar,
}) => {
  usePageMeta({
    title: "Tax Rate Explorer",
    description:
      "Visualize and explore your marginal and effective tax rates across different income levels and states.",
  });

  const url = { searchParams, setSearchParams };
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
  } = useCityTax(url, selectedState);

  const otherIncome = shortTermCapitalGains + longTermCapitalGains;
  const { groups, totalTax, rates, chartData, chartOptions } = useMemo(() => {
    const taxAt = (wages) =>
      calculateTax({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus,
        ordinaryIncome: wages,
        shortTermCapitalGains,
        longTermCapitalGains,
        stateJurisdiction: selectedState,
        city,
      });
    const taxBreakdown = taxAt(ordinaryIncome);
    const taxGroups = groupTaxes(
      taxBreakdown,
      JurisdictionNameToEnum[selectedState].readable,
    );
    const nextRates = nextDollarRates(ordinaryIncome, taxAt);
    return {
      groups: taxGroups,
      totalTax: taxBreakdown["Total Tax"],
      rates: nextRates,
      chartData: buildRateChartData({
        ...taxRateSeries({ ordinaryIncome, otherIncome, taxAt }),
        groups: taxGroups,
      }),
      chartOptions: buildRateChartOptions({
        income: ordinaryIncome,
        rate: nextRates.reduce((sum, rate) => sum + rate, 0),
      }),
    };
  }, [
    ordinaryIncome,
    shortTermCapitalGains,
    longTermCapitalGains,
    otherIncome,
    filingStatus,
    selectedState,
    city,
  ]);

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
            <TaxYearBadge />
          </Box>
          <Typography variant="body2" color="text.secondary">
            See where your income goes and what tax takes from the next dollar
            you earn
          </Typography>
        </Grid>
        <Grid>
          <ShareButton onCopy={showSnackbar} label="Share Analysis" />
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
            QUICK SCENARIOS:
          </Typography>
          <PresetList
            presets={TAX_CHART_PRESETS}
            basePath="/tax-rate-explorer"
          />
        </Box>
        <Grid container spacing={2} alignItems="flex-start">
          <Grid size={{ xs: 12, sm: 6, md: hasCities ? 4 : 2.5 }}>
            <TextField
              select
              label="Filing Status"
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
          <Grid size={{ xs: 12, sm: 6, md: hasCities ? 4 : 2.5 }}>
            <TextField
              select
              label="State Jurisdiction"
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
          <Grid size={{ xs: 12, sm: 4, md: hasCities ? 4 : 2.3 }}>
            <NumberField
              label="Ordinary Income"
              value={ordinaryIncome}
              onValueChange={setOrdinaryIncome}
              min={0}
              fullWidth
              variant="filled"
              size="small"
              inputProps={{ step: 1000 }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4, md: hasCities ? 4 : 2.3 }}>
            <NumberField
              label="Short Term Gains"
              value={shortTermCapitalGains}
              onValueChange={setShortTermCapitalGains}
              min={0}
              fullWidth
              variant="filled"
              size="small"
              inputProps={{ step: 1000 }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4, md: hasCities ? 4 : 2.4 }}>
            <NumberField
              label="Long Term Gains"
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
              totalIncome={ordinaryIncome + otherIncome}
              totalTax={totalTax}
              groups={groups}
              rates={rates}
            />
          </Grid>
          <Grid size={{ xs: 12, lg: 8 }}>
            <Typography
              component="h2"
              variant="body2"
              color="text.secondary"
              sx={{ mb: 1 }}
            >
              Tax on your next dollar, as your wages change
              {otherIncome > 0 && " and your gains stay the same"}
            </Typography>
            <Box sx={{ position: "relative", height: { xs: 320, sm: 400 } }}>
              <Line
                data={chartData}
                options={chartOptions}
                plugins={RATE_CHART_PLUGINS}
                role="img"
                aria-label="Share of the next dollar of wages taken by each group of taxes, stacked, and average tax rate, by wages"
              />
            </Box>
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
            Understanding the Analysis
          </Typography>
        </AccordionSummary>
        <AccordionDetails sx={{ px: 3, pb: 4 }}>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            The summary shows your total tax. The chart shows how much of each
            extra dollar of wages goes to tax, from zero to about twice your
            income.
            <br />
            <br />
            <a
              href="https://www.irs.gov/filing/federal-income-tax-rates-and-brackets"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "inherit" }}
            >
              Source: IRS Tax Rates & Brackets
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
                Reading the Chart
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                <strong>Stacked layers</strong> show your{" "}
                <strong>marginal rate</strong>: the tax on the next dollar of
                wages, with your gains held the same. The dashed line marks your
                income, and the dimmed part past it shows what a raise would
                cost. Narrow spikes are places where a tax jumps or a credit
                ends; the tallest are cut off.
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
                Key Inflection Points
              </Typography>
              <Typography
                component="div"
                variant="body2"
                color="text.secondary"
              >
                <ul style={{ paddingLeft: 20, margin: 0 }}>
                  <li>
                    <strong>Social Security Cap:</strong> The SS tax disappears
                    after ${SOCIAL_SECURITY_WAGE_BASE_LIMIT.toLocaleString()} in
                    wages.
                  </li>
                  <li>
                    <strong>Progressivity:</strong> Notice the "steps" in
                    marginal rates as income climbs.
                  </li>
                  <li>
                    <strong>Capital Gains:</strong> Extra wages can push
                    long-term gains into a higher rate, which adds to the tax on
                    the next dollar.
                  </li>
                  <li>
                    <strong>City Taxes:</strong> Some cities tax residents,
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
