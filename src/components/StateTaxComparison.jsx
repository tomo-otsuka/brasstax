import React, { useMemo, useState } from "react";
import { STATE_TAX_DATA } from "../data/stateTaxData.js";
import { FilingStatusEnum, JurisdictionNameToEnum } from "../constants.js";
import { Bar } from "react-chartjs-2";
import { DARK_CHART_THEME } from "../utils/chartConfig";
import {
  getEnumParam,
  getNumericParam,
  updateSearchParams as applySearchParams,
} from "../utils/urlParams";
import { calculateTax } from "../taxFunctions";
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
  TextField,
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

const FILING_STATUS_VALUES = Object.values(FilingStatusEnum).map((s) => s.name);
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
      "Compare total tax burdens across all 50 US states and D.C. including income, property, and sales taxes.",
  });

  const [income, setIncome] = useState(
    getNumericParam(searchParams, "income", 100000, { min: 0 }),
  );
  const [homeValue, setHomeValue] = useState(
    getNumericParam(searchParams, "homeValue", 500000, { min: 0 }),
  );
  const [spending, setSpending] = useState(
    getNumericParam(searchParams, "spending", 20000, { min: 0 }),
  );
  const [filingStatus, setFilingStatus] = useState(
    getEnumParam(
      searchParams,
      "filingStatus",
      FILING_STATUS_VALUES,
      FilingStatusEnum.SINGLE.name,
    ),
  );
  const [orderBy, setOrderBy] = useState(
    getEnumParam(searchParams, "orderBy", SORTABLE_COLUMNS, "totalTax"),
  );
  const [order, setOrder] = useState(
    getEnumParam(searchParams, "order", ["asc", "desc"], "desc"),
  );

  const updateSearchParams = (key, value) => {
    applySearchParams(searchParams, setSearchParams, { [key]: value });
  };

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

  const results = useMemo(
    () =>
      Object.entries(STATE_TAX_DATA)
        .map(([stateName, taxData]) => {
          const incomeTax = calculateTax({
            jurisdiction: stateName,
            filingStatus,
            ordinaryIncome: income,
          })["Total Tax"];
          const propertyTax =
            Math.max(0, homeValue) * taxData.property_tax_rate;
          const salesTax = Math.max(0, spending) * taxData.sales_tax_rate;
          const totalTax = incomeTax + propertyTax + salesTax;

          return {
            stateName: JurisdictionNameToEnum[stateName].readable,
            incomeTax,
            propertyTax,
            salesTax,
            totalTax,
          };
        })
        .sort((a, b) => {
          if (orderBy === "stateName") {
            const cmp = a.stateName.localeCompare(b.stateName);
            return order === "asc" ? cmp : -cmp;
          }
          const diff = a[orderBy] - b[orderBy];
          return order === "asc" ? diff : -diff;
        }),
    [income, homeValue, spending, filingStatus, orderBy, order],
  );

  return (
    <Box sx={{ flexGrow: 1, padding: 2 }}>
      <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
        <Grid size="grow">
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1 }}>
            <Typography variant="h4" component="h1">
              State Tax Comparison
            </Typography>
            <TaxYearBadge />
          </Box>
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
          <Typography variant="h6">About This Tool</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Typography sx={{ mb: 2 }}>
            Get a high-level comparison of state tax burdens. This tool
            estimates income, property, and sales taxes—it's meant for general
            comparison, not precise planning.
          </Typography>
          <Typography variant="h6" gutterBottom>
            How We Calculate
          </Typography>
          <ul>
            <li>
              <Typography>
                <strong>Income Tax:</strong> Based on each state's tax brackets
                for your filing status.
              </Typography>
            </li>
            <li>
              <Typography>
                <strong>Property Tax:</strong> Uses statewide average rates.
                Actual rates vary by county.
              </Typography>
            </li>
            <li>
              <Typography>
                <strong>Sales Tax:</strong> Statewide average applied to your
                estimated annual spending.
              </Typography>
            </li>
          </ul>
        </AccordionDetails>
      </Accordion>
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <ResultsIcon sx={{ color: "primary.main" }} />
            <Typography variant="h6">Your Inputs</Typography>
          </Box>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                label="Annual Income"
                type="number"
                value={income}
                onChange={(e) => {
                  setIncome(Number(e.target.value));
                  updateSearchParams("income", e.target.value);
                }}
                fullWidth
                inputProps={{ step: 1000 }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                label="Home Value"
                type="number"
                value={homeValue}
                onChange={(e) => {
                  setHomeValue(Number(e.target.value));
                  updateSearchParams("homeValue", e.target.value);
                }}
                fullWidth
                inputProps={{ step: 1000 }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                label="Annual Spending (Goods)"
                type="number"
                value={spending}
                onChange={(e) => {
                  setSpending(Number(e.target.value));
                  updateSearchParams("spending", e.target.value);
                }}
                fullWidth
                inputProps={{ step: 1000 }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <FormControl fullWidth>
                <InputLabel>Filing Status</InputLabel>
                <Select
                  value={filingStatus}
                  onChange={(e) => {
                    setFilingStatus(e.target.value);
                    updateSearchParams("filingStatus", e.target.value);
                  }}
                  label="Filing Status"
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
                label: "Income Tax",
                data: results.map((r) => r.incomeTax),
                backgroundColor: "rgba(255, 99, 132, 0.5)",
              },
              {
                label: "Property Tax",
                data: results.map((r) => r.propertyTax),
                backgroundColor: "rgba(53, 162, 235, 0.5)",
              },
              {
                label: "Sales Tax",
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
                  Income Tax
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
                  Property Tax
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
                  Sales Tax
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
                  Total Tax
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
