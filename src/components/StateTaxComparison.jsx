import React, { useMemo, useState } from "react";
import { NumberField } from "./common/NumberField";
import { FilingStatusEnum, FILING_STATUS_VALUES } from "../constants";
import { Bar } from "react-chartjs-2";
import { formatCurrency } from "../utils/formatters";
import { DARK_CHART_THEME } from "../utils/chartConfig";
import {
  getEnumParam,
  updateSearchParams as applySearchParams,
} from "../utils/urlParams";
import { compareStateTaxes, sortStateRows } from "../utils/stateComparison";
import { useUrlState, numberParam, enumParam } from "./common/useUrlState";
import { usePageMeta } from "./common/usePageMeta";
import {
  Grid,
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Link,
  Card,
  CardContent,
  TableSortLabel,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";
import {
  ExpandMore as ExpandMoreIcon,
  Tune as InputsIcon,
} from "@mui/icons-material";
import { TaxYearPicker } from "./common/TaxYearPicker";
import { useTaxYear } from "./common/useTaxYear";
import { ShareButton } from "./common/ShareButton";

// Total comes second so it shows without scrolling on a phone.
const COLUMNS = [
  { key: "stateName", label: "State" },
  { key: "totalTax", label: "Total tax" },
  { key: "incomeTax", label: "Income tax" },
  { key: "payrollTax", label: "Payroll tax" },
  { key: "propertyTax", label: "Property tax" },
  { key: "salesTax", label: "Sales tax" },
];
/** A newly picked column starts with its highest tax, or state names from A. */
const firstOrderFor = (key) => (key === "stateName" ? "asc" : "desc");
const COLUMN_KEYS = COLUMNS.map(({ key }) => key);

// Keeps the state in view while the taxes scroll on a phone.
const STATE_CELL_SX = {
  position: "sticky",
  left: 0,
  zIndex: 1,
  bgcolor: "#181b21",
};

const CHART_TAXES = [
  { key: "incomeTax", label: "Income tax", color: "rgba(255, 99, 132, 0.5)" },
  { key: "payrollTax", label: "Payroll tax", color: "rgba(212, 175, 87, 0.7)" },
  {
    key: "propertyTax",
    label: "Property tax",
    color: "rgba(53, 162, 235, 0.5)",
  },
  { key: "salesTax", label: "Sales tax", color: "rgba(75, 192, 192, 0.5)" },
];

const CHART_OPTIONS = {
  maintainAspectRatio: false,
  responsive: true,
  indexAxis: "y",
  interaction: { mode: "index", axis: "y", intersect: false },
  plugins: {
    legend: { labels: { color: DARK_CHART_THEME.textColor } },
    tooltip: {
      callbacks: {
        label: (ctx) => `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.x)}`,
        footer: (items) =>
          `Total: ${formatCurrency(
            items.reduce((sum, item) => sum + item.parsed.x, 0),
          )}`,
      },
    },
  },
  scales: {
    x: {
      stacked: true,
      ticks: {
        color: DARK_CHART_THEME.tickColor,
        maxRotation: 0,
        autoSkipPadding: 16,
        callback: (value) => `$${value.toLocaleString("en-US")}`,
      },
      grid: { color: DARK_CHART_THEME.gridColor },
    },
    y: {
      stacked: true,
      ticks: {
        autoSkip: false,
        color: DARK_CHART_THEME.textColor,
        font: { size: 10 },
      },
      grid: { color: DARK_CHART_THEME.gridColor },
    },
  },
};

const SOURCE_LINKS = {
  property:
    "https://taxfoundation.org/wp-content/uploads/2026/05/TaxFoundation_FactsFigures26-5-28.pdf",
  sales:
    "https://taxfoundation.org/data/all/state/2026-sales-tax-rates-midyear/",
};

const SourceLink = ({ href, children }) => (
  <Link href={href} target="_blank" rel="noopener noreferrer">
    {children}
  </Link>
);

export function StateTaxComparison({
  searchParams,
  setSearchParams,
  showSnackbar,
}) {
  usePageMeta({
    title: "State Tax Comparison",
    description:
      "Compare estimated income, payroll, property and sales tax in all 50 states and D.C.",
  });

  const { taxYear, setTaxYear, url } = useTaxYear({
    searchParams,
    setSearchParams,
  });
  const [income, setIncome] = useUrlState(
    url,
    "income",
    numberParam(100000, { min: 0 }),
  );
  const [homeValue, setHomeValue] = useUrlState(
    url,
    "homeValue",
    numberParam(500000, { min: 0 }),
  );
  const [spending, setSpending] = useUrlState(
    url,
    "spending",
    numberParam(20000, { min: 0 }),
  );
  const [filingStatus, setFilingStatus] = useUrlState(
    url,
    "filingStatus",
    enumParam(FILING_STATUS_VALUES, FilingStatusEnum.SINGLE.name),
  );
  // Sort order is kept in plain state: both keys are written to the URL at
  // once in handleRequestSort.
  const [orderBy, setOrderBy] = useState(
    getEnumParam(searchParams, "orderBy", COLUMN_KEYS, "totalTax"),
  );
  const [order, setOrder] = useState(
    getEnumParam(searchParams, "order", ["asc", "desc"], "desc"),
  );

  const handleRequestSort = (property) => {
    const otherOrder = order === "asc" ? "desc" : "asc";
    const newOrder =
      orderBy === property ? otherOrder : firstOrderFor(property);
    setOrder(newOrder);
    setOrderBy(property);
    applySearchParams(url.searchParams, url.setSearchParams, {
      order: newOrder,
      orderBy: property,
    });
  };

  // Taxes only depend on the inputs; re-sorting doesn't recompute 50 states.
  const rows = useMemo(
    () =>
      compareStateTaxes({ taxYear, income, homeValue, spending, filingStatus }),
    [taxYear, income, homeValue, spending, filingStatus],
  );
  const results = useMemo(
    () => sortStateRows(rows, orderBy, order),
    [rows, orderBy, order],
  );

  const hasAwaiting = rows.some(({ awaitsFigures }) => awaitsFigures);

  return (
    <Box sx={{ flexGrow: 1, padding: 2 }}>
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
              State Tax Comparison
            </Typography>
            <TaxYearPicker taxYear={taxYear} onChange={setTaxYear} />
          </Box>
          <Typography variant="body2" color="text.secondary">
            See what you'd pay in income, payroll, property and sales tax in
            each state
          </Typography>
        </Grid>
        <Grid>
          <ShareButton onCopy={showSnackbar} variant="contained" />
        </Grid>
      </Grid>
      <Accordion sx={{ mb: 2 }}>
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          aria-controls="explanation-content"
          id="explanation-header"
        >
          <Typography variant="h6">How this works</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Typography sx={{ mb: 2 }}>
            These are rough estimates for comparing states, not for planning a
            budget. City income taxes are left out, and so are county ones
            outside Maryland and Indiana.
          </Typography>
          <Typography variant="h6" gutterBottom>
            How each tax is estimated
          </Typography>
          <ul>
            <li>
              <Typography>
                <strong>Income tax:</strong> Uses each state's {taxYear}{" "}
                brackets, standard deduction, personal exemptions and credits
                for your filing status, assuming wages, no dependents and an age
                under 65. In Maryland and Indiana, where every county charges
                its own income tax, it adds a typical county rate: 3.2% in
                Maryland, and Indianapolis's 2.02% in Indiana.
              </Typography>
            </li>
            <li>
              <Typography>
                <strong>Payroll tax:</strong> Adds {taxYear} state taxes taken
                out of paychecks, such as disability insurance and paid leave.
                It treats your income as one person's wages and leaves out
                federal Social Security and Medicare, which are the same
                everywhere.
              </Typography>
            </li>
            <li>
              <Typography>
                <strong>Property tax:</strong> Applies the statewide average
                rate homeowners paid in 2024, the latest in the{" "}
                <SourceLink href={SOURCE_LINKS.property}>
                  Tax Foundation's 2026 tables
                </SourceLink>
                , to your home value. Actual rates vary by county.
              </Typography>
            </li>
            <li>
              <Typography>
                <strong>Sales tax:</strong> Applies the state rate plus the
                average local rate, as of{" "}
                <SourceLink href={SOURCE_LINKS.sales}>July 2026</SourceLink>, to
                your taxable spending.
              </Typography>
            </li>
          </ul>
        </AccordionDetails>
      </Accordion>
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <InputsIcon sx={{ color: "primary.main" }} />
            <Typography variant="h6">Your numbers</Typography>
          </Box>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 3 }}>
              <NumberField
                label="Annual income"
                value={income}
                onValueChange={setIncome}
                min={0}
                fullWidth
                inputProps={{ step: 1000 }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <NumberField
                label="Home value"
                value={homeValue}
                onValueChange={setHomeValue}
                min={0}
                helperText="Enter 0 if you rent"
                fullWidth
                inputProps={{ step: 1000 }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <NumberField
                label="Annual taxable spending"
                value={spending}
                onValueChange={setSpending}
                min={0}
                fullWidth
                inputProps={{ step: 1000 }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <FormControl fullWidth>
                <InputLabel id="filing-status-label">Filing status</InputLabel>
                <Select
                  labelId="filing-status-label"
                  id="filing-status"
                  value={filingStatus}
                  onChange={(e) => setFilingStatus(e.target.value)}
                  label="Filing status"
                >
                  {Object.values(FilingStatusEnum).map((status) => (
                    <MenuItem key={status.name} value={status.name}>
                      {status.readable}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      <Paper sx={{ mt: 2, height: 800, borderRadius: 1 }}>
        <Bar
          data={{
            labels: results.map((r) => r.stateName),
            datasets: CHART_TAXES.map(({ key, label, color }) => ({
              label,
              data: results.map((r) => r[key]),
              backgroundColor: color,
            })),
          }}
          options={CHART_OPTIONS}
          role="img"
          aria-label="Bar chart of estimated income, payroll, property and sales tax in each state. The table below has the same numbers."
        />
      </Paper>
      <Typography
        variant="caption"
        component="p"
        color="text.secondary"
        sx={{ mt: 2 }}
      >
        Property tax uses 2024 average rates. Sales tax uses July 2026 rates.
        Income and payroll tax use {taxYear} rates.
        {hasAwaiting &&
          ` States marked "some ${taxYear - 1} amounts" hadn't published all their ${taxYear} ones as of December ${taxYear - 1}.`}
        <Box component="span" sx={{ display: { sm: "none" } }}>
          {" "}
          Swipe the table sideways to see each tax.
        </Box>
      </Typography>
      <TableContainer component={Paper} sx={{ mt: 1, borderRadius: 1 }}>
        <Table
          aria-label="Estimated taxes by state"
          sx={{
            "& .MuiTableCell-root": { px: { xs: 1.25, sm: 2 } },
          }}
        >
          <TableHead>
            <TableRow>
              {COLUMNS.map(({ key, label }) => (
                <TableCell
                  key={key}
                  align={key === "stateName" ? "left" : "right"}
                  sx={key === "stateName" ? STATE_CELL_SX : undefined}
                  sortDirection={orderBy === key ? order : false}
                >
                  <TableSortLabel
                    active={orderBy === key}
                    direction={orderBy === key ? order : firstOrderFor(key)}
                    onClick={() => handleRequestSort(key)}
                  >
                    {label}
                  </TableSortLabel>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {results.map((result) => (
              <TableRow key={result.stateName}>
                <TableCell component="th" scope="row" sx={STATE_CELL_SX}>
                  {result.stateName}
                  {result.hasCountyTax && (
                    <Typography
                      variant="caption"
                      component="div"
                      color="text.secondary"
                    >
                      with county tax
                    </Typography>
                  )}
                  {result.awaitsFigures && (
                    <Typography
                      variant="caption"
                      component="div"
                      color="text.secondary"
                    >
                      some {taxYear - 1} amounts
                    </Typography>
                  )}
                </TableCell>
                {COLUMNS.slice(1).map(({ key }) => (
                  <TableCell
                    key={key}
                    align="right"
                    sx={key === "totalTax" ? { fontWeight: 700 } : undefined}
                  >
                    {formatCurrency(result[key])}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
