import React, { useState, useMemo } from "react";
import {
  Box,
  Grid,
  TextField,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  MenuItem,
  InputAdornment,
  Tooltip as MuiTooltip,
  Tabs,
  Tab,
  Chip,
  Card,
  CardContent,
} from "@mui/material";
import {
  ExpandMore as ExpandMoreIcon,
  Store,
  Home,
  Business,
  Calculate,
  Timeline,
  PieChart as PieChartIcon,
  MonetizationOn,
  Public,
  ArrowDownward,
  ArrowUpward,
} from "@mui/icons-material";
import { Line } from "react-chartjs-2";
import { formatCompactCurrency, formatCurrency } from "../utils/formatters";
import {
  getBooleanParam,
  getEnumParam,
  getNumericParam,
  updateSearchParams as applySearchParams,
} from "../utils/urlParams";
import { InputSection } from "./common/InputSection";
import { ResultCard } from "./common/ResultCard";
import { TaxYearBadge } from "./common/TaxYearBadge";
import { ShareButton } from "./common/ShareButton";
import { usePageMeta } from "./common/usePageMeta";
import { PERSONAS, PERSONA_KEYS } from "./prop13/personas";
import { useProp13Results } from "./prop13/useProp13Results";
import { LoopholeTab } from "./prop13/LoopholeTab";
import { SAVINGS_CHART_OPTIONS, buildSavingsChartData } from "./prop13/charts";
import {
  CA_PROPERTY_TAX_RATE,
  ANNUAL_ASSESSMENT_CAP,
  MARKET_TO_ASSESSED_RATIO,
  REVENUE_NEUTRAL_RATE,
} from "../utils/prop13";

export const Prop13Analysis = ({
  searchParams,
  setSearchParams,
  showSnackbar,
}) => {
  usePageMeta({
    title: "Prop 13 Analysis",
    description:
      "Understand California's Proposition 13 and its impact on property taxes, revenue, and housing.",
  });

  const currentYear = new Date().getFullYear();
  const mode = getEnumParam(
    searchParams,
    "mode",
    ["my-property", "loophole"],
    "my-property",
  );
  const persona = getEnumParam(
    searchParams,
    "persona",
    PERSONA_KEYS,
    "recentHomePurchaser",
  );
  const loopholeClosed = getBooleanParam(searchParams, "loopholeClosed", false);

  const [purchasePrice, setPurchasePrice] = useState(
    getNumericParam(
      searchParams,
      "purchasePrice",
      PERSONAS[persona].purchasePrice,
      { min: 0 },
    ),
  );
  const [purchaseYear, setPurchaseYear] = useState(
    getNumericParam(
      searchParams,
      "purchaseYear",
      PERSONAS[persona].purchaseYear,
      { min: 1978, max: currentYear },
    ),
  );
  const [currentValue, setCurrentValue] = useState(
    getNumericParam(
      searchParams,
      "currentValue",
      PERSONAS[persona].currentValue,
      { min: 0 },
    ),
  );

  const updateSearchParams = (key, value) => {
    applySearchParams(searchParams, setSearchParams, { [key]: value });
  };

  const handleModeChange = (_, newMode) => {
    updateSearchParams("mode", newMode);
  };

  const handlePersonaChange = (p) => {
    applySearchParams(searchParams, setSearchParams, {
      persona: p,
      purchasePrice: null,
      purchaseYear: null,
      currentValue: null,
    });
    const personaData = PERSONAS[p];
    setPurchasePrice(personaData.purchasePrice);
    setPurchaseYear(personaData.purchaseYear);
    setCurrentValue(personaData.currentValue);
  };

  const handleLoopholeToggle = (e) => {
    updateSearchParams("loopholeClosed", !e.target.checked);
  };

  const safePurchaseYear = Math.min(
    currentYear,
    Math.max(1978, Number(purchaseYear) || currentYear),
  );

  const results = useProp13Results(
    Number(purchasePrice) || 0,
    safePurchaseYear,
    Number(currentValue) || 0,
    loopholeClosed,
  );

  const chartData = useMemo(
    () => buildSavingsChartData(results.timeSeriesData),
    [results.timeSeriesData],
  );

  return (
    <Box
      sx={{
        position: "relative",
        my: 2,
        animation: "fadeInUp 0.8s ease-out",
      }}
    >
      <Typography
        variant="h3"
        component="h1"
        gutterBottom
        sx={{
          background: "linear-gradient(135deg, #ffffff 0%, #8b5cf6 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          fontWeight: 900,
          letterSpacing: "-0.02em",
          fontSize: { xs: "1.8rem", md: "2.5rem" },
        }}
      >
        Prop 13 Analysis
      </Typography>
      <Typography
        variant="h6"
        color="text.secondary"
        sx={{ maxWidth: "700px", mb: 4, lineHeight: 1.6 }}
      >
        See how California's same-rule system creates a two-tier tax outcome
        based on timing. Without Prop 13, everyone would pay a lower, fair
        revenue-neutral rate. Instead, new buyers subsidize long-time owners and
        commercial real estate holding businesses.
      </Typography>

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          mb: 3,
          flexWrap: "wrap",
        }}
      >
        <TaxYearBadge />
        <Chip
          label="California Only"
          size="small"
          sx={{
            backgroundColor: "rgba(139, 92, 246, 0.15)",
            color: "#8b5cf6",
            fontWeight: 600,
          }}
        />
        <MuiTooltip title="The rate required to keep total CA tax revenue unchanged if all properties were reassessed to market value">
          <Chip
            label="Revenue Neutral"
            size="small"
            sx={{
              backgroundColor: "rgba(139, 92, 246, 0.15)",
              color: "#8b5cf6",
              fontWeight: 600,
              cursor: "help",
            }}
          />
        </MuiTooltip>
      </Box>

      {/* Mode Selector */}
      <Box sx={{ mb: 4, borderBottom: 1, borderColor: "divider" }}>
        <Tabs
          value={mode}
          onChange={handleModeChange}
          sx={{
            "& .MuiTab-root": {
              textTransform: "none",
              fontWeight: 600,
              minHeight: 48,
            },
          }}
        >
          <Tab
            value="my-property"
            label="My Property"
            icon={<Home />}
            iconPosition="start"
          />
          <Tab
            value="loophole"
            label="The Commercial Loophole"
            icon={<Store />}
            iconPosition="start"
          />
        </Tabs>
      </Box>

      {mode === "my-property" && (
        <Box>
          <InputSection title="Property Details" icon={<Business />}>
            <TextField
              select
              variant="filled"
              label="Select Persona"
              value={persona}
              onChange={(e) => handlePersonaChange(e.target.value)}
              fullWidth
              sx={{
                backgroundColor: "rgba(139, 92, 246, 0.05)",
                borderRadius: 1,
                "& .MuiFilledInput-root": {
                  backgroundColor: "transparent",
                },
                "& .MuiFilledInput-root:hover": {
                  backgroundColor: "rgba(139, 92, 246, 0.08)",
                },
                "& .MuiFilledInput-root.Mui-focused": {
                  backgroundColor: "rgba(139, 92, 246, 0.1)",
                },
              }}
            >
              {Object.entries(PERSONAS).map(([key, p]) => (
                <MenuItem key={key} value={key}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    {p.icon}
                    <Box>
                      <Typography variant="body1" sx={{ fontWeight: 600 }}>
                        {p.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {p.description}
                      </Typography>
                    </Box>
                  </Box>
                </MenuItem>
              ))}
            </TextField>

            <Grid container spacing={3} sx={{ mt: 1 }}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Purchase Price"
                  type="text"
                  value={
                    purchasePrice ? Number(purchasePrice).toLocaleString() : ""
                  }
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^\d]/g, "");
                    const numVal = val ? Number(val) : "";
                    setPurchasePrice(numVal);
                    updateSearchParams("purchasePrice", numVal);
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">$</InputAdornment>
                    ),
                  }}
                  sx={{ mb: 2 }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Purchase Year"
                  type="number"
                  value={purchaseYear}
                  onChange={(e) => {
                    setPurchaseYear(Number(e.target.value));
                    updateSearchParams("purchaseYear", e.target.value);
                  }}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">yr</InputAdornment>
                    ),
                  }}
                  inputProps={{ min: 1978, max: new Date().getFullYear() }}
                  sx={{ mb: 2 }}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label="Current Estimated Value"
                  type="text"
                  value={
                    currentValue ? Number(currentValue).toLocaleString() : ""
                  }
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^\d]/g, "");
                    const numVal = val ? Number(val) : "";
                    setCurrentValue(numVal);
                    updateSearchParams("currentValue", numVal);
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">$</InputAdornment>
                    ),
                  }}
                />
              </Grid>
            </Grid>
          </InputSection>

          {/* Results */}
          <Grid container spacing={3} sx={{ mt: 2 }}>
            <Grid size={{ xs: 12, md: 4 }}>
              <ResultCard
                title="Current Annual Tax"
                value={results.annualTax}
                icon={<Home />}
                label={`Based on assessed value of ${formatCurrency(Math.round(results.assessedValue))} at 1%`}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <ResultCard
                title="Fair Tax"
                tooltip="Revenue Neutral Rate"
                value={results.annualFairTax}
                icon={<Public />}
                label={`What you'd pay at ${(REVENUE_NEUTRAL_RATE * 100).toFixed(2)}% fair market rate`}
                resultColor="#ef4444"
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <ResultCard
                title={
                  results.annualSubsidy >= 0
                    ? "Prop 13 Benefit"
                    : "Prop 13 Penalty"
                }
                value={Math.abs(results.annualSubsidy)}
                icon={
                  results.annualSubsidy >= 0 ? (
                    <ArrowDownward />
                  ) : (
                    <ArrowUpward />
                  )
                }
                label={
                  results.annualSubsidy >= 0
                    ? `You are subsidized by ${formatCompactCurrency(Math.abs(results.annualSubsidy))} per year compared to a fair revenue-neutral system.`
                    : `You are overpaying by ${formatCompactCurrency(Math.abs(results.annualSubsidy))} per year to subsidize long-time property owners.`
                }
                resultColor={results.annualSubsidy >= 0 ? "#10b981" : "#ef4444"}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <ResultCard
                title="Total Paid to Date"
                value={results.totalPaid}
                icon={<MonetizationOn />}
                label={`Over ${results.yearsSincePurchase} years`}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <ResultCard
                title="Cumulative Fair Tax"
                value={results.totalFairTaxPaid}
                icon={<Public />}
                label="What you would have paid in a fair system"
                resultColor="#ef4444"
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <ResultCard
                title={
                  results.cumulativeSubsidy >= 0
                    ? "Prop 13 Savings to Date"
                    : "Penalty Paid to Date"
                }
                value={Math.abs(results.cumulativeSubsidy)}
                icon={
                  results.cumulativeSubsidy >= 0 ? (
                    <ArrowDownward />
                  ) : (
                    <ArrowUpward />
                  )
                }
                label={
                  results.cumulativeSubsidy >= 0
                    ? `You have been subsidized by ${formatCompactCurrency(Math.abs(results.cumulativeSubsidy))} total by newer property buyers`
                    : `You have overpaid ${formatCompactCurrency(Math.abs(results.cumulativeSubsidy))} total, subsidizing long-time property owners`
                }
                resultColor={
                  results.cumulativeSubsidy >= 0 ? "#10b981" : "#ef4444"
                }
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Card>
                <CardContent>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      mb: 2,
                    }}
                  >
                    <Timeline sx={{ color: "primary.main" }} />
                    <Typography variant="h6">Divergence Over Time</Typography>
                  </Box>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    gutterBottom
                  >
                    Cumulative property taxes paid vs. what you would've paid
                    under market-based taxation
                  </Typography>
                  <Box sx={{ mt: 3 }}>
                    <Line data={chartData} options={SAVINGS_CHART_OPTIONS} />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Share Button */}
          <Box sx={{ mt: 3, display: "flex", justifyContent: "flex-end" }}>
            <ShareButton onCopy={showSnackbar} label="Share These Numbers" />
          </Box>
        </Box>
      )}

      {mode === "loophole" && (
        <LoopholeTab
          loopholeClosed={loopholeClosed}
          handleLoopholeToggle={handleLoopholeToggle}
        />
      )}

      {/* Revenue Breakdown */}
      <InputSection
        title="California Revenue Breakdown"
        icon={<PieChartIcon />}
        sx={{ mt: 4 }}
      >
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <ResultCard
              title="Total State Property Tax"
              value="100B"
              icon={<MonetizationOn />}
              label="2025-2026 FY total revenue"
              resultColor="#10b981"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <ResultCard
              title="Property Tax Rate"
              value={CA_PROPERTY_TAX_RATE * 100}
              valuePrefix=""
              valueSuffix="%"
              icon={<Home />}
              label="Capped by Prop 13 (1% of assessed value)"
              resultColor="#d4af57"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <ResultCard
              title="Assessment Growth Cap"
              value={ANNUAL_ASSESSMENT_CAP * 100}
              valuePrefix=""
              valueSuffix="%"
              icon={<Calculate />}
              label="Max annual increase in assessed value"
              resultColor="#f59e0b"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <ResultCard
              title="Fair Rate"
              tooltip="Revenue Neutral"
              value={Number((REVENUE_NEUTRAL_RATE * 100).toFixed(2))}
              valuePrefix=""
              valueSuffix="%"
              icon={<Public />}
              label={`If all CA property was reassessed`}
              resultColor="#ef4444"
            />
          </Grid>
        </Grid>
      </InputSection>

      {/* About Revenue Neutrality Accordion */}
      <Accordion sx={{ mt: 4 }}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="h6" fontWeight={600}>
            What is a "Revenue Neutral" Fair Tax?
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Typography variant="body2" sx={{ lineHeight: 1.8, mb: 2 }}>
            If Proposition 13 were repealed and all properties were reassessed
            to their true market value, total assessed value in California would
            roughly double. If we wanted to keep total property tax revenue
            exactly the same ("revenue neutral"), the overall tax rate would
            need to drop proportionally.
          </Typography>
          <Typography variant="body2" sx={{ lineHeight: 1.8, mb: 2 }}>
            The California Board of Equalization reported the state's total net
            assessed property value at ~$9.15 trillion for 2025–26. However,
            estimates of the <em>true market value</em> of all CA real estate
            (including Zillow's ~$10T+ residential estimate plus commercial real
            estate) place the total market value at approximately{" "}
            <strong>{MARKET_TO_ASSESSED_RATIO}x</strong> the assessed value.
          </Typography>
          <Typography variant="body2" sx={{ lineHeight: 1.8, mb: 2 }}>
            Therefore, if every property paid taxes on its true market value, a
            fair, revenue-neutral tax rate would only need to be roughly{" "}
            <strong>{(REVENUE_NEUTRAL_RATE * 100).toFixed(2)}%</strong> instead
            of the current 1% to generate the exact same state revenue.
          </Typography>
          <Typography variant="body2" sx={{ lineHeight: 1.8, mb: 2 }}>
            When recent buyers pay 1% on their true market value, they are
            paying a <strong>penalty</strong> to subsidize long-time owners who
            pay 1% on artificially low assessed values.
          </Typography>
        </AccordionDetails>
      </Accordion>

      {/* About Prop 13 Accordion */}
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="h6" fontWeight={600}>
            About Proposition 13
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Typography variant="body2" sx={{ lineHeight: 1.8, mb: 2 }}>
            <strong>Proposition 13</strong> (1978) amended the California
            Constitution to cap property taxes at 1% of assessed value, with
            annual assessed value increases capped at 2%. Full reassessment only
            occurs upon change of ownership.
          </Typography>
          <Typography variant="body2" sx={{ lineHeight: 1.8, mb: 2 }}>
            This created an asymmetry by timing:
          </Typography>
          <Box sx={{ ml: 2, mb: 2 }}>
            <Typography variant="body2" sx={{ mb: 1 }}>
              <strong>Long-time property owners:</strong> Pay taxes based on
              decades-old assessed values (capped at 2% annual increase)
            </Typography>
            <Typography variant="body2">
              <strong>New property buyers:</strong> Pay taxes based on current
              market value (full reassessment)
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ lineHeight: 1.8, mb: 2 }}>
            There is no distinction between residential and commercial -- the
            same rule creates different outcomes depending on when you bought.
          </Typography>
        </AccordionDetails>
      </Accordion>
    </Box>
  );
};
