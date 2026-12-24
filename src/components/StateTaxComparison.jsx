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
  Card,
  CardContent,
  TableSortLabel,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";
import {
  ExpandMore as ExpandMoreIcon,
  Leaderboard as ResultsIcon,
} from "@mui/icons-material";
import { TaxYearBadge } from "./common/TaxYearBadge";
import { ShareButton } from "./common/ShareButton";

const SORTABLE_COLUMNS = new Set([
  "stateName",
  "incomeTax",
  "propertyTax",
  "salesTax",
  "totalTax",
]);

export function StateTaxComparison({
  searchParams,
  setSearchParams,
  showSnackbar,
}) {
  usePageMeta({
    title: "State Tax Comparison",
    description:
      "Compare estimated income, property and sales tax in all 50 states and D.C.",
  });

  const url = { searchParams, setSearchParams };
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
    getEnumParam(searchParams, "orderBy", SORTABLE_COLUMNS, "totalTax"),
  );
  const [order, setOrder] = useState(
    getEnumParam(searchParams, "order", ["asc", "desc"], "desc"),
  );

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === "asc";
    const newOrder = isAsc ? "desc" : "asc";
    setOrder(newOrder);
    setOrderBy(property);
    applySearchParams(searchParams, setSearchParams, {
      order: newOrder,
      orderBy: property,
    });
  };

  // Taxes only depend on the inputs; re-sorting doesn't recompute 50 states.
  const rows = useMemo(
    () => compareStateTaxes({ income, homeValue, spending, filingStatus }),
    [income, homeValue, spending, filingStatus],
  );
  const results = useMemo(
    () => sortStateRows(rows, orderBy, order),
    [rows, orderBy, order],
  );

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
            <TaxYearBadge />
          </Box>
          <Typography variant="body2" color="text.secondary">
            See what you'd pay in income, property and sales tax in each state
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
            budget. City and county income taxes and state payroll taxes are
            left out.
          </Typography>
          <Typography variant="h6" gutterBottom>
            How each tax is estimated
          </Typography>
          <ul>
            <li>
              <Typography>
                <strong>Income tax:</strong> Uses each state's 2026 brackets,
                standard deduction, personal exemptions and credits for your
                filing status, assuming wages, no dependents and an age under
                65.{" "}
              </Typography>
            </li>
            <li>
              <Typography>
                <strong>Property tax:</strong> Applies the statewide average
                rate to your home value. Actual rates vary by county.
              </Typography>
            </li>
            <li>
              <Typography>
                <strong>Sales tax:</strong> Applies the statewide average rate
                to your taxable spending.
              </Typography>
            </li>
          </ul>
        </AccordionDetails>
      </Accordion>
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <ResultsIcon sx={{ color: "primary.main" }} />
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
                <InputLabel>Filing status</InputLabel>
                <Select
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
      <TableContainer
        component={Paper}
        sx={{ marginTop: 2, height: "800px", borderRadius: 1 }}
      >
        <Bar
          data={{
            labels: results.map((r) => r.stateName),
            datasets: [
              {
                label: "Income tax",
                data: results.map((r) => r.incomeTax),
                backgroundColor: "rgba(255, 99, 132, 0.5)",
              },
              {
                label: "Property tax",
                data: results.map((r) => r.propertyTax),
                backgroundColor: "rgba(53, 162, 235, 0.5)",
              },
              {
                label: "Sales tax",
                data: results.map((r) => r.salesTax),
                backgroundColor: "rgba(75, 192, 192, 0.5)",
              },
            ],
          }}
          options={{
            maintainAspectRatio: false,
            responsive: true,
            indexAxis: "y",
            plugins: {
              legend: {
                labels: {
                  color: DARK_CHART_THEME.textColor,
                },
              },
              tooltip: {
                callbacks: {
                  label: (ctx) =>
                    `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.x)}`,
                },
              },
            },
            scales: {
              x: {
                stacked: true,
                ticks: {
                  color: DARK_CHART_THEME.tickColor,
                  callback: (value) => `$${value.toLocaleString()}`,
                },
                grid: { color: DARK_CHART_THEME.gridColor },
              },
              y: {
                stacked: true,
                ticks: {
                  autoSkip: false,
                  color: DARK_CHART_THEME.textColor,
                  font: {
                    size: 10,
                  },
                },
                grid: { color: DARK_CHART_THEME.gridColor },
              },
            },
          }}
        />
      </TableContainer>
      <TableContainer component={Paper} sx={{ marginTop: 2, borderRadius: 1 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell
                sortDirection={orderBy === "stateName" ? order : false}
              >
                <TableSortLabel
                  active={orderBy === "stateName"}
                  direction={orderBy === "stateName" ? order : "asc"}
                  onClick={() => handleRequestSort("stateName")}
                >
                  State
                </TableSortLabel>
              </TableCell>
              <TableCell
                align="right"
                sortDirection={orderBy === "incomeTax" ? order : false}
              >
                <TableSortLabel
                  active={orderBy === "incomeTax"}
                  direction={orderBy === "incomeTax" ? order : "asc"}
                  onClick={() => handleRequestSort("incomeTax")}
                >
                  Income tax
                </TableSortLabel>
              </TableCell>
              <TableCell
                align="right"
                sortDirection={orderBy === "propertyTax" ? order : false}
              >
                <TableSortLabel
                  active={orderBy === "propertyTax"}
                  direction={orderBy === "propertyTax" ? order : "asc"}
                  onClick={() => handleRequestSort("propertyTax")}
                >
                  Property tax
                </TableSortLabel>
              </TableCell>
              <TableCell
                align="right"
                sortDirection={orderBy === "salesTax" ? order : false}
              >
                <TableSortLabel
                  active={orderBy === "salesTax"}
                  direction={orderBy === "salesTax" ? order : "asc"}
                  onClick={() => handleRequestSort("salesTax")}
                >
                  Sales tax
                </TableSortLabel>
              </TableCell>
              <TableCell
                align="right"
                sortDirection={orderBy === "totalTax" ? order : false}
              >
                <TableSortLabel
                  active={orderBy === "totalTax"}
                  direction={orderBy === "totalTax" ? order : "asc"}
                  onClick={() => handleRequestSort("totalTax")}
                >
                  Total tax
                </TableSortLabel>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {results.map((result) => (
              <TableRow key={result.stateName}>
                <TableCell component="th" scope="row">
                  {result.stateName}
                </TableCell>
                <TableCell align="right">
                  {result.incomeTax.toLocaleString("en-US", {
                    style: "currency",
                    currency: "USD",
                    maximumFractionDigits: 0,
                  })}
                </TableCell>
                <TableCell align="right">
                  {result.propertyTax.toLocaleString("en-US", {
                    style: "currency",
                    currency: "USD",
                    maximumFractionDigits: 0,
                  })}
                </TableCell>
                <TableCell align="right">
                  {result.salesTax.toLocaleString("en-US", {
                    style: "currency",
                    currency: "USD",
                    maximumFractionDigits: 0,
                  })}
                </TableCell>
                <TableCell align="right">
                  {result.totalTax.toLocaleString("en-US", {
                    style: "currency",
                    currency: "USD",
                    maximumFractionDigits: 0,
                  })}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
