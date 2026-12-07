import React, { useState, useMemo } from "react";
import { Bar } from "react-chartjs-2";
import { DARK_CHART_THEME } from "../utils/chartConfig";
import {
  getEnumParam,
  getNumericParam,
  updateSearchParams as applySearchParams,
} from "../utils/urlParams";
import {
  DeductionTypeEnum,
  FilingStatusEnum,
  JurisdictionEnum,
} from "../constants";
import { calculateTax } from "../taxFunctions";
import { usePageMeta } from "./common/usePageMeta";
import {
  Grid,
  Box,
  Typography,
  TextField,
  MenuItem,
  Card,
  CardContent,
  Divider,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Tabs,
  Tab,
} from "@mui/material";
import {
  ExpandMore as ExpandMoreIcon,
  LocationOn as StateIcon,
  Person as PersonIcon,
  Favorite as ResultIcon,
} from "@mui/icons-material";

import { TaxYearBadge } from "./common/TaxYearBadge";
import { ShareButton } from "./common/ShareButton";

function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const STATE_VALUES = Object.values(JurisdictionEnum)
  .filter((j) => j.name !== JurisdictionEnum.FEDERAL.name)
  .map((j) => j.name);

export function MarriagePenalty({
  searchParams,
  setSearchParams,
  showSnackbar,
}) {
  usePageMeta({
    title: "Marriage Penalty Calculator",
    description:
      "Analyze how getting married impacts your taxes. Discover if you face a marriage penalty or bonus.",
  });

  const [ordinaryIncome1, setOrdinaryIncome1] = useState(
    getNumericParam(searchParams, "ordinaryIncome1", 75000, { min: 0 }),
  );
  const [shortTermCapitalGains1, setShortTermCapitalGains1] = useState(
    getNumericParam(searchParams, "shortTermCapitalGains1", 5000),
  );
  const [longTermCapitalGains1, setLongTermCapitalGains1] = useState(
    getNumericParam(searchParams, "longTermCapitalGains1", 10000),
  );
  const [ordinaryIncome2, setOrdinaryIncome2] = useState(
    getNumericParam(searchParams, "ordinaryIncome2", 75000, { min: 0 }),
  );
  const [shortTermCapitalGains2, setShortTermCapitalGains2] = useState(
    getNumericParam(searchParams, "shortTermCapitalGains2", 0),
  );
  const [longTermCapitalGains2, setLongTermCapitalGains2] = useState(
    getNumericParam(searchParams, "longTermCapitalGains2", 0),
  );
  const [selectedState, setSelectedState] = useState(
    getEnumParam(
      searchParams,
      "selectedState",
      STATE_VALUES,
      JurisdictionEnum.CALIFORNIA.name,
    ),
  );
  const [tabValue, setTabValue] = useState(0);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const updateSearchParams = (key, value) => {
    applySearchParams(searchParams, setSearchParams, { [key]: value });
  };

  const tax1 = useMemo(
    () =>
      calculateTax({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        ordinaryIncome: ordinaryIncome1,
        shortTermCapitalGains: shortTermCapitalGains1,
        longTermCapitalGains: longTermCapitalGains1,
        deductionType: DeductionTypeEnum.STANDARD.name,
        itemizedDeduction: 0,
        taxCredits: 0,
        stateJurisdiction: selectedState,
      }),
    [
      ordinaryIncome1,
      shortTermCapitalGains1,
      longTermCapitalGains1,
      selectedState,
    ],
  );

  const tax2 = useMemo(
    () =>
      calculateTax({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        ordinaryIncome: ordinaryIncome2,
        shortTermCapitalGains: shortTermCapitalGains2,
        longTermCapitalGains: longTermCapitalGains2,
        deductionType: DeductionTypeEnum.STANDARD.name,
        itemizedDeduction: 0,
        taxCredits: 0,
        stateJurisdiction: selectedState,
      }),
    [
      ordinaryIncome2,
      shortTermCapitalGains2,
      longTermCapitalGains2,
      selectedState,
    ],
  );

  const taxMarried = useMemo(
    () =>
      calculateTax({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.MARRIED_FILING_JOINTLY.name,
        ordinaryIncome: { p1: ordinaryIncome1, p2: ordinaryIncome2 },
        shortTermCapitalGains: shortTermCapitalGains1 + shortTermCapitalGains2,
        longTermCapitalGains: longTermCapitalGains1 + longTermCapitalGains2,
        deductionType: DeductionTypeEnum.STANDARD.name,
        itemizedDeduction: 0,
        taxCredits: 0,
        stateJurisdiction: selectedState,
      }),
    [
      ordinaryIncome1,
      shortTermCapitalGains1,
      longTermCapitalGains1,
      ordinaryIncome2,
      shortTermCapitalGains2,
      longTermCapitalGains2,
      selectedState,
    ],
  );

  const taxMFS1 = useMemo(
    () =>
      calculateTax({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.MARRIED_FILING_SEPARATELY.name,
        ordinaryIncome: ordinaryIncome1,
        shortTermCapitalGains: shortTermCapitalGains1,
        longTermCapitalGains: longTermCapitalGains1,
        deductionType: DeductionTypeEnum.STANDARD.name,
        itemizedDeduction: 0,
        taxCredits: 0,
        stateJurisdiction: selectedState,
      }),
    [
      ordinaryIncome1,
      shortTermCapitalGains1,
      longTermCapitalGains1,
      selectedState,
    ],
  );

  const taxMFS2 = useMemo(
    () =>
      calculateTax({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.MARRIED_FILING_SEPARATELY.name,
        ordinaryIncome: ordinaryIncome2,
        shortTermCapitalGains: shortTermCapitalGains2,
        longTermCapitalGains: longTermCapitalGains2,
        deductionType: DeductionTypeEnum.STANDARD.name,
        itemizedDeduction: 0,
        taxCredits: 0,
        stateJurisdiction: selectedState,
      }),
    [
      ordinaryIncome2,
      shortTermCapitalGains2,
      longTermCapitalGains2,
      selectedState,
    ],
  );

  const taxMFSCombined = useMemo(() => {
    const combined = {};
    const keys = new Set([...Object.keys(taxMFS1), ...Object.keys(taxMFS2)]);
    for (const key of keys) {
      combined[key] = (taxMFS1[key] || 0) + (taxMFS2[key] || 0);
    }
    return combined;
  }, [taxMFS1, taxMFS2]);

  const taxDifference = useMemo(() => {
    const difference = {};
    for (const key in taxMarried) {
      difference[key] = taxMarried[key] - (tax1[key] || 0) - (tax2[key] || 0);
    }
    return difference;
  }, [tax1, tax2, taxMarried]);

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

  const chartOptions = useMemo(
    () => ({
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
    }),
    [],
  );

  return (
    <Box component="main" sx={{ flexGrow: 1, padding: 2 }}>
      <Box component="header" sx={{ mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size="grow">
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1 }}>
              <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
                Marriage Penalty Calculator
              </Typography>
              <TaxYearBadge />
            </Box>
            <Typography variant="body2" color="text.secondary">
              Analyze the financial impact of filing jointly vs individually as
              single filers
            </Typography>
          </Grid>
          <Grid>
            <ShareButton onCopy={showSnackbar} />
          </Grid>
        </Grid>
      </Box>

      {/* Tier 1: Input Ribbon (Common) */}
      <Box component="section" sx={{ mb: 3 }}>
        <Card variant="outlined" sx={{ bgcolor: "background.paper" }}>
          <CardContent sx={{ p: { xs: 2, md: 3 } }}>
            <Grid container spacing={3} alignItems="flex-start">
              <Grid size={{ xs: 12, md: 2 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    mb: 1,
                    color: "primary.main",
                  }}
                >
                  <StateIcon fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                    Jurisdiction
                  </Typography>
                </Box>
                <TextField
                  select
                  value={selectedState}
                  onChange={(e) => {
                    setSelectedState(e.target.value);
                    updateSearchParams("selectedState", e.target.value);
                  }}
                  fullWidth
                  size="small"
                  variant="filled"
                  hiddenLabel
                  inputProps={{ "aria-label": "State Jurisdiction" }}
                >
                  {Object.values(JurisdictionEnum)
                    .filter((j) => j.name !== JurisdictionEnum.FEDERAL.name)
                    .map((state) => (
                      <MenuItem key={state.name} value={state.name}>
                        {state.readable}
                      </MenuItem>
                    ))}
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, md: 5 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    mb: 1,
                    color: "text.secondary",
                  }}
                >
                  <PersonIcon fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                    Person 1
                  </Typography>
                </Box>
                <Grid container spacing={1.5}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      label="Income"
                      type="number"
                      value={ordinaryIncome1}
                      onChange={(e) => {
                        setOrdinaryIncome1(Number(e.target.value));
                        updateSearchParams("ordinaryIncome1", e.target.value);
                      }}
                      fullWidth
                      size="small"
                    />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 4 }}>
                    <TextField
                      label="ST Gains"
                      type="number"
                      value={shortTermCapitalGains1}
                      onChange={(e) => {
                        setShortTermCapitalGains1(Number(e.target.value));
                        updateSearchParams(
                          "shortTermCapitalGains1",
                          e.target.value,
                        );
                      }}
                      fullWidth
                      size="small"
                    />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 4 }}>
                    <TextField
                      label="LT Gains"
                      type="number"
                      value={longTermCapitalGains1}
                      onChange={(e) => {
                        setLongTermCapitalGains1(Number(e.target.value));
                        updateSearchParams(
                          "longTermCapitalGains1",
                          e.target.value,
                        );
                      }}
                      fullWidth
                      size="small"
                    />
                  </Grid>
                </Grid>
              </Grid>

              <Grid size={{ xs: 12, md: 5 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    mb: 1,
                    color: "text.secondary",
                  }}
                >
                  <PersonIcon fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                    Person 2
                  </Typography>
                </Box>
                <Grid container spacing={1.5}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      label="Income"
                      type="number"
                      value={ordinaryIncome2}
                      onChange={(e) => {
                        setOrdinaryIncome2(Number(e.target.value));
                        updateSearchParams("ordinaryIncome2", e.target.value);
                      }}
                      fullWidth
                      size="small"
                    />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 4 }}>
                    <TextField
                      label="ST Gains"
                      type="number"
                      value={shortTermCapitalGains2}
                      onChange={(e) => {
                        setShortTermCapitalGains2(Number(e.target.value));
                        updateSearchParams(
                          "shortTermCapitalGains2",
                          e.target.value,
                        );
                      }}
                      fullWidth
                      size="small"
                    />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 4 }}>
                    <TextField
                      label="LT Gains"
                      type="number"
                      value={longTermCapitalGains2}
                      onChange={(e) => {
                        setLongTermCapitalGains2(Number(e.target.value));
                        updateSearchParams(
                          "longTermCapitalGains2",
                          e.target.value,
                        );
                      }}
                      fullWidth
                      size="small"
                    />
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Box>

      <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          aria-label="analysis tabs"
        >
          <Tab
            id="simple-tab-0"
            aria-controls="simple-tabpanel-0"
            label="1. Marriage Impact (Single vs Joint)"
          />
          <Tab
            id="simple-tab-1"
            aria-controls="simple-tabpanel-1"
            label="2. Filing Optimization (Separate vs Joint)"
          />
        </Tabs>
      </Box>

      {/* TAB 1: MARRIAGE IMPACT */}
      <TabPanel value={tabValue} index={0}>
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
                  <Bar data={chartData} options={chartOptions} />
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
      </TabPanel>

      {/* TAB 2: FILING OPTIMIZATION */}
      <TabPanel value={tabValue} index={1}>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card variant="outlined">
              <CardContent>
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                  gutterBottom
                >
                  Separate (MFS) vs Joint (MFJ)
                </Typography>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 1,
                  }}
                >
                  <Typography variant="body1">
                    Separate Tax Liability:
                  </Typography>
                  <Typography variant="h6">
                    $
                    {(taxMFSCombined["Total Tax"] || 0).toLocaleString(
                      undefined,
                      { maximumFractionDigits: 0 },
                    )}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 2,
                  }}
                >
                  <Typography variant="body1">Joint Tax Liability:</Typography>
                  <Typography variant="h6">
                    $
                    {taxMarried["Total Tax"].toLocaleString(undefined, {
                      maximumFractionDigits: 0,
                    })}
                  </Typography>
                </Box>
                <Divider sx={{ my: 2 }} />
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 1,
                    bgcolor:
                      taxMarried["Total Tax"] < taxMFSCombined["Total Tax"]
                        ? "rgba(16, 185, 129, 0.1)"
                        : "rgba(244, 63, 94, 0.1)",
                    color:
                      taxMarried["Total Tax"] < taxMFSCombined["Total Tax"]
                        ? "success.light"
                        : "error.light",
                  }}
                >
                  <Typography variant="subtitle1" fontWeight="bold">
                    {taxMarried["Total Tax"] < taxMFSCombined["Total Tax"]
                      ? "Joint Filing is Estimated to be More Beneficial"
                      : "Separate Filing may lower estimated liability"}
                  </Typography>
                  <Typography variant="body2">
                    Difference: $
                    {Math.abs(
                      taxMarried["Total Tax"] - taxMFSCombined["Total Tax"],
                    ).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                bgcolor: "warning.main", // Fallback
                background: "rgba(245, 158, 11, 0.05)",
                borderColor: "rgba(245, 158, 11, 0.3)",
              }}
            >
              <Typography
                variant="subtitle1"
                gutterBottom
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  color: "warning.light",
                  fontWeight: 700,
                }}
              >
                ⚠️ Important MFS Warnings
              </Typography>
              <Typography variant="body2" sx={{ mb: 2 }}>
                Even if the math above shows a lower tax available with MFS,
                filing separately typically disqualifies you from major tax
                benefits, including:
              </Typography>
              <ul style={{ margin: 0, paddingLeft: "20px" }}>
                <li>
                  <Typography variant="body2">
                    Premium Tax Credit (marketplace insurance)
                  </Typography>
                </li>
                <li>
                  <Typography variant="body2">
                    Student Loan Interest deduction
                  </Typography>
                </li>
                <li>
                  <Typography variant="body2">
                    Education credits (AOTC/LLC)
                  </Typography>
                </li>
                <li>
                  <Typography variant="body2">
                    Child and Dependent Care Credit (usually)
                  </Typography>
                </li>
                <li>
                  <Typography variant="body2">
                    Roth IRA contributions (income limit often $0)
                  </Typography>
                </li>
              </ul>
            </Paper>
          </Grid>
        </Grid>

        {/* Detailed Breakdown Table (Separate vs Joint) */}
        <Box component="section">
          <Typography variant="h6" sx={{ mb: 2, px: 1, fontWeight: 600 }}>
            Detailed Breakdown (MFS vs MFJ)
          </Typography>
          <TableContainer
            component={Paper}
            elevation={0}
            variant="outlined"
            sx={{ borderRadius: 1, overflow: "hidden" }}
          >
            <Table aria-label="mfs comparison table" size="medium">
              <TableHead>
                <TableRow sx={{ bgcolor: "action.hover" }}>
                  <TableCell sx={{ fontWeight: 700 }}>Tax Category</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>
                    Separately (Combined MFS)
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>
                    Jointly (MFJ)
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>
                    Difference
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {Object.keys(taxMarried).map((key) => {
                  const isTotal = key === "Total Tax";
                  const valMFJ = taxMarried[key] || 0;
                  const valMFS = taxMFSCombined[key] || 0;
                  const diff = valMFJ - valMFS;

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
                          {valMFS.toLocaleString(undefined, {
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 0,
                          })}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body1">
                          $
                          {valMFJ.toLocaleString(undefined, {
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 0,
                          })}
                        </Typography>
                      </TableCell>
                      <TableCell
                        align="right"
                        sx={{
                          color:
                            diff < 0
                              ? "success.main"
                              : diff > 0
                                ? "error.main"
                                : "text.secondary",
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
                          {diff > 0 ? "+" : ""}
                          {Math.round(diff) === 0 ? "-" : "$"}
                          {Math.round(diff) !== 0 &&
                            diff.toLocaleString(undefined, {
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
      </TabPanel>

      {/* About Section */}
      <Box sx={{ mt: 4 }}>
        <Accordion variant="outlined">
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography sx={{ fontWeight: 600 }}>About This Tool</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography sx={{ mb: 2 }}>
              The "marriage penalty" (or bonus) is the difference between what a
              couple pays filing <strong>Jointly (MFJ)</strong> versus what they
              would pay as <strong>two Single filers</strong>.
            </Typography>
            <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
              Why compare to Single filing?
            </Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              This comparison shows the tax impact of <em>being married</em>.
              We've also added a{" "}
              <strong>Married Filing Separately (MFS)</strong> comparison point
              so you can see if separate returns might offer a benefit, though
              MFS generally disallows many credits and deductions available to
              Joint filers.
            </Typography>
            <Typography
              variant="subtitle1"
              sx={{ fontWeight: 700 }}
              gutterBottom
            >
              Why Does This Happen?
            </Typography>
            <Typography sx={{ mb: 2 }}>
              When two people with similar incomes marry, their combined income
              can push them into higher brackets—because joint brackets aren't
              always double the single brackets. On the flip side, couples with
              very different incomes often see a <strong>marriage bonus</strong>
              .
              <br />
              <br />
              <a
                href="https://www.irs.gov/filing/federal-income-tax-rates-and-brackets"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "inherit" }}
              >
                Source: IRS Standard Deduction & Brackets
              </a>
            </Typography>
          </AccordionDetails>
        </Accordion>
      </Box>
    </Box>
  );
}
