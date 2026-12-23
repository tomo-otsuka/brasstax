import React, { useCallback, useMemo } from "react";
import { Line } from "react-chartjs-2";
import { SOCIAL_SECURITY_WAGE_BASE_LIMIT } from "../constants/taxRates";
import {
  FilingStatusEnum,
  JurisdictionEnum,
  FILING_STATUS_VALUES,
  STATE_VALUES,
  STATE_JURISDICTIONS,
} from "../constants";
import {
  marginalRateSeries,
  taxOnFirstDollars,
} from "../utils/taxRateExplorer";
import {
  useUrlState,
  numberParam,
  enumParam,
  handleNumberInput,
} from "./common/useUrlState";
import { useCityTax } from "./common/useCityTax";
import { CityTaxField } from "./common/CityTaxField";
import { usePageMeta } from "./common/usePageMeta";
import {
  RATE_CHART_OPTIONS,
  RATE_CHART_PLUGINS,
  buildRateChartData,
} from "./taxRateExplorer/chart";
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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Card,
} from "@mui/material";
import {
  ExpandMore as ExpandMoreIcon,
  Calculate as CalculateIcon,
} from "@mui/icons-material";

import { ResultCard } from "./common/ResultCard";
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
  // Presets link to this page with new query params, so re-read on URL change.
  const [filingStatus, setFilingStatus] = useUrlState(
    url,
    "filingStatus",
    enumParam(FILING_STATUS_VALUES, FilingStatusEnum.SINGLE.name),
    { syncFromUrl: true },
  );
  const [ordinaryIncome, setOrdinaryIncome] = useUrlState(
    url,
    "ordinaryIncome",
    numberParam(250000, { min: 0 }),
    { syncFromUrl: true },
  );
  const [shortTermCapitalGains, setShortTermCapitalGains] = useUrlState(
    url,
    "shortTermCapitalGains",
    numberParam(0, { min: 0 }),
    { syncFromUrl: true },
  );
  const [longTermCapitalGains, setLongTermCapitalGains] = useUrlState(
    url,
    "longTermCapitalGains",
    numberParam(50000, { min: 0 }),
    { syncFromUrl: true },
  );
  const [selectedState, setSelectedState] = useUrlState(
    url,
    "selectedState",
    enumParam(STATE_VALUES, JurisdictionEnum.WASHINGTON.name),
    { syncFromUrl: true },
  );

  const {
    city,
    hasCities,
    fieldProps: cityFieldProps,
  } = useCityTax(url, selectedState, { syncFromUrl: true });

  const calculateTaxForChart = useCallback(
    (income) =>
      taxOnFirstDollars({
        income,
        ordinaryIncome,
        shortTermCapitalGains,
        longTermCapitalGains,
        filingStatus,
        selectedState,
        city,
      }),
    [
      ordinaryIncome,
      shortTermCapitalGains,
      longTermCapitalGains,
      filingStatus,
      selectedState,
      city,
    ],
  );

  const totalIncome =
    Math.max(0, Number(ordinaryIncome)) +
    Math.max(0, Number(shortTermCapitalGains)) +
    Math.max(0, Number(longTermCapitalGains));

  const taxBreakdown = useMemo(
    () => calculateTaxForChart(totalIncome),
    [calculateTaxForChart, totalIncome],
  );
  const effectiveTaxRate =
    totalIncome > 0 ? taxBreakdown["Total Tax"] / totalIncome : 0;

  const chartData = useMemo(
    () =>
      buildRateChartData(marginalRateSeries(totalIncome, calculateTaxForChart)),
    [calculateTaxForChart, totalIncome],
  );

  return (
    <Box sx={{ flexGrow: 1, padding: { xs: 2, md: 3 } }}>
      {/* Tier 1: Header */}
      <Grid container spacing={2} alignItems="center" sx={{ mb: 4 }}>
        <Grid size="grow">
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1 }}>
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
            Interactive visualization of marginal tax brackets and effective
            rates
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
            <TextField
              label="Ordinary Income"
              type="number"
              value={ordinaryIncome}
              onChange={handleNumberInput(setOrdinaryIncome)}
              fullWidth
              variant="filled"
              size="small"
              inputProps={{ step: 1000 }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4, md: hasCities ? 4 : 2.3 }}>
            <TextField
              label="Short Term Gains"
              type="number"
              value={shortTermCapitalGains}
              onChange={handleNumberInput(setShortTermCapitalGains)}
              fullWidth
              variant="filled"
              size="small"
              inputProps={{ step: 1000 }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4, md: hasCities ? 4 : 2.4 }}>
            <TextField
              label="Long Term Gains"
              type="number"
              value={longTermCapitalGains}
              onChange={handleNumberInput(setLongTermCapitalGains)}
              fullWidth
              variant="filled"
              size="small"
              inputProps={{ step: 1000 }}
            />
          </Grid>
        </Grid>
      </Card>

      {/* Tier 3: Analysis Area */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card
            sx={{
              p: 3,
              height: "100%",
              background: "rgba(255, 255, 255, 0.02)",
              border: "1px solid rgba(255, 255, 255, 0.05)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
            }}
          >
            <Box sx={{ position: "relative", height: { xs: 500, sm: 400 } }}>
              <Line
                data={chartData}
                options={RATE_CHART_OPTIONS}
                plugins={RATE_CHART_PLUGINS}
                role="img"
                aria-label="Marginal rate of each tax, stacked, and overall effective rate by income"
              />
            </Box>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <Box sx={{ position: "sticky", top: "2rem" }}>
            <ResultCard
              title="Results Summary"
              icon={<CalculateIcon />}
              value={taxBreakdown["Total Tax"]}
              subtitle={`Total Tax on $${totalIncome.toLocaleString()} income`}
              label={`${(effectiveTaxRate * 100).toFixed(2)}% effective rate`}
            >
              <TableContainer
                component={Paper}
                sx={{
                  mt: 2,
                  boxShadow: "none",
                  background: "rgba(255, 255, 255, 0.03)",
                }}
              >
                <Table size="small" aria-label="tax breakdown">
                  <TableHead>
                    <TableRow>
                      <TableCell
                        sx={{ color: "text.secondary", fontWeight: 700 }}
                      >
                        Tax Type
                      </TableCell>
                      <TableCell
                        align="right"
                        sx={{ color: "text.secondary", fontWeight: 700 }}
                      >
                        Amount
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {Object.entries(taxBreakdown)
                      .filter(([key]) => key !== "Total Tax")
                      .map(([key, value]) => (
                        <TableRow key={key}>
                          <TableCell component="th" scope="row">
                            {key}
                          </TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600 }}>
                            $
                            {value.toLocaleString(undefined, {
                              maximumFractionDigits: 2,
                            })}
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </ResultCard>
          </Box>
        </Grid>
      </Grid>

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
            This chart visualizes how each dollar of your income is taxed,
            exposing the hidden dynamics of marginal brackets and effective
            rates.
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
                <strong>Stacked Layers</strong> represent your{" "}
                <strong>marginal rate</strong>—the tax on your next dollar.
                Watch for jumps as you cross brackets. Each color corresponds to
                a different tax level (Federal, SS, State, City, etc.).
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                <strong>The White Line</strong> represents your{" "}
                <strong>effective rate</strong>—total tax divided by total
                income. It provides a smoother view of your actual tax burden.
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
                    <strong>Capital Gains:</strong> Long-term gains benefit from
                    significantly lower preferential rates.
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
