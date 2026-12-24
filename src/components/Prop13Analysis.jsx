import React, { useState, useMemo } from "react";
import {
  Box,
  Grid,
  Link,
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
import { NumberField } from "./common/NumberField";
import { InputSection } from "./common/InputSection";
import { ResultCard } from "./common/ResultCard";
import { ShareButton } from "./common/ShareButton";
import { usePageMeta } from "./common/usePageMeta";
import { PERSONAS, PERSONA_KEYS } from "./prop13/personas";
import { useProp13Results } from "./prop13/useProp13Results";
import { LoopholeTab } from "./prop13/LoopholeTab";
import { VALUE_CHART_OPTIONS, buildValueChartData } from "./prop13/charts";
import {
  AVERAGE_TOTAL_TAX_RATE,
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
      "See how much California's Prop 13 raises or lowers your property tax compared with taxing every property at market value.",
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

  const results = useProp13Results(
    Number(purchasePrice) || 0,
    purchaseYear,
    Number(currentValue) || 0,
    loopholeClosed,
  );

  // An example stops being that example once its numbers are edited.
  const example = PERSONAS[persona];
  const isUnedited =
    Number(purchasePrice) === example.purchasePrice &&
    purchaseYear === example.purchaseYear &&
    Number(currentValue) === example.currentValue;
  const shownPersona = isUnedited ? persona : "custom";
  const hasValues = Number(purchasePrice) > 0 && Number(currentValue) > 0;

  const chartData = useMemo(
    () => buildValueChartData(results.timeSeriesData),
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
        In California, property tax depends on when you bought. If every
        property were taxed at market value, California could raise the same
        money with a lower rate for everyone. Instead, new buyers subsidize
        long-time owners and businesses that hold on to commercial real estate.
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
        <Chip
          label="California only"
          size="small"
          sx={{
            backgroundColor: "rgba(139, 92, 246, 0.15)",
            color: "#a78bfa",
            fontWeight: 600,
          }}
        />
        <MuiTooltip title="Without Prop 13, this rate on full market value would raise about the same total property tax">
          <Chip
            label={`Rate without Prop 13: about ${(REVENUE_NEUTRAL_RATE * 100).toFixed(2)}%`}
            size="small"
            sx={{
              backgroundColor: "rgba(139, 92, 246, 0.15)",
              color: "#a78bfa",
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
          variant="scrollable"
          scrollButtons="auto"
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
            label="My property"
            icon={<Home />}
            iconPosition="start"
          />
          <Tab
            value="loophole"
            label="The commercial loophole"
            icon={<Store />}
            iconPosition="start"
          />
        </Tabs>
      </Box>

      {mode === "my-property" && (
        <Box>
          <InputSection title="Your property" icon={<Business />}>
            <TextField
              select
              variant="filled"
              label="Start from an example"
              value={shownPersona}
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

            <Grid container spacing={3} sx={{ mt: 3 }}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Purchase price"
                  type="text"
                  value={
                    purchasePrice ? Number(purchasePrice).toLocaleString() : ""
                  }
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^\d]/g, "");
                    const numVal = val ? Number(val) : "";
                    setPurchasePrice(numVal);
                    updateSearchParams("purchasePrice", numVal || 0);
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
                <NumberField
                  fullWidth
                  label="Purchase year"
                  value={purchaseYear}
                  onValueChange={(year) => {
                    setPurchaseYear(year);
                    updateSearchParams("purchaseYear", year);
                  }}
                  min={1978}
                  max={currentYear}

                  sx={{ mb: 2 }}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label="Current market value"
                  type="text"
                  value={
                    currentValue ? Number(currentValue).toLocaleString() : ""
                  }
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^\d]/g, "");
                    const numVal = val ? Number(val) : "";
                    setCurrentValue(numVal);
                    updateSearchParams("currentValue", numVal || 0);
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
          {hasValues ? (
            <Grid container spacing={3} sx={{ mt: 2 }}>
              <Grid size={{ xs: 12, md: 4 }}>
                <ResultCard
                  title="Your base tax"
                  value={results.annualTax}
                  icon={<Home />}
                  label={`1% a year of your ${formatCurrency(Math.round(results.assessedValue))} assessed value`}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <ResultCard
                  title="Without Prop 13"
                  tooltip="The rate that would raise the same total property tax if every property were taxed at market value"
                  value={results.annualFairTax}
                  icon={<Public />}
                  label={`About ${(REVENUE_NEUTRAL_RATE * 100).toFixed(2)}% a year of your property's market value`}
                  resultColor="#ef4444"
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <ResultCard
                  title={
                    results.annualSubsidy >= 0 ? "You save" : "You overpay"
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
                      ? `Newer buyers subsidize you by about ${formatCompactCurrency(Math.abs(results.annualSubsidy))} a year`
                      : `You subsidize long-time owners by about ${formatCompactCurrency(Math.abs(results.annualSubsidy))} a year`
                  }
                  resultColor={
                    results.annualSubsidy >= 0 ? "#10b981" : "#ef4444"
                  }
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <Typography variant="body2" color="text.secondary">
                  These amounts leave out local voter-approved bonds, so your
                  bill will likely be higher. With bonds, the statewide average
                  rate is about{" "}
                  <Link
                    href="https://boe.ca.gov/proptaxes/pdf/202607PRCTaxRate.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {(AVERAGE_TOTAL_TAX_RATE * 100).toFixed(2)}%
                  </Link>{" "}
                  of assessed value.
                </Typography>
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
                      <Typography variant="h6">How the gap grows</Typography>
                    </Box>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      gutterBottom
                    >
                      {results.yearsSincePurchase > 0
                        ? "The assessed value you're taxed on, next to your property's market value. Assumes assessed value rose the full 2% every year and market value grew at a steady rate."
                        : "You bought this year, so there is no history to chart yet. From here, your assessed value can rise by at most 2% a year, however fast the market value grows."}
                    </Typography>
                    {results.yearsSincePurchase > 0 && (
                      <Box
                        sx={{ mt: 3, height: { xs: 300, sm: 380, md: 480 } }}
                      >
                        <Line data={chartData} options={VALUE_CHART_OPTIONS} />
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          ) : (
            <Typography color="text.secondary" sx={{ mt: 3 }}>
              Enter a purchase price and a current market value to see your
              results.
            </Typography>
          )}

          {/* Share Button */}
          <Box sx={{ mt: 3, display: "flex", justifyContent: "flex-end" }}>
            <ShareButton onCopy={showSnackbar} iconOnlyOnPhones={false} />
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
        title="California property tax in numbers"
        icon={<PieChartIcon />}
        sx={{ mt: 4 }}
      >
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <ResultCard
              title="Property tax collected"
              value="105B"
              icon={<MonetizationOn />}
              label="Statewide, 2025–26 fiscal year"
              resultColor="#10b981"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <ResultCard
              title="Base tax rate"
              value={CA_PROPERTY_TAX_RATE * 100}
              valuePrefix=""
              valueSuffix="%"
              icon={<Home />}
              label="Prop 13's cap, on assessed value"
              resultColor="#d4af57"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <ResultCard
              title="Yearly increase cap"
              value={ANNUAL_ASSESSMENT_CAP * 100}
              valuePrefix=""
              valueSuffix="%"
              icon={<Calculate />}
              label="The most assessed value can rise in a year"
              resultColor="#f59e0b"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <ResultCard
              title="Rate without Prop 13"
              value={Number((REVENUE_NEUTRAL_RATE * 100).toFixed(2))}
              valuePrefix=""
              valueSuffix="%"
              icon={<Public />}
              label="A rough estimate that raises the same total"
              resultColor="#ef4444"
            />
          </Grid>
        </Grid>
      </InputSection>

      {/* About Revenue Neutrality Accordion */}
      <Accordion sx={{ mt: 4 }}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="h6" fontWeight={600}>
            What would the rate be without Prop 13?
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Typography variant="body2" sx={{ lineHeight: 1.8, mb: 2 }}>
            If Prop 13 were repealed and every property were reassessed at
            market value, total assessed value in California would nearly
            double. To collect the same total property tax, the rate could drop
            by the same proportion. That is called a{" "}
            <strong>revenue-neutral</strong> rate.
          </Typography>
          <Typography variant="body2" sx={{ lineHeight: 1.8, mb: 2 }}>
            The California Board of Equalization put total net assessed value at
            about $9.15 trillion for 2025–26. Estimates of market value,
            including Zillow's figure of more than $10 trillion for homes plus
            commercial real estate, come to roughly{" "}
            <strong>{MARKET_TO_ASSESSED_RATIO}x</strong> that.
          </Typography>
          <Typography variant="body2" sx={{ lineHeight: 1.8, mb: 2 }}>
            So if every property were taxed on its market value, the rate would
            only need to be about{" "}
            <strong>{(REVENUE_NEUTRAL_RATE * 100).toFixed(2)}%</strong> instead
            of 1% to raise the same amount. This is a rough estimate, because
            nobody measures the market value of every property. If market value
            were 1.6x assessed value, the rate would be about{" "}
            {(CA_PROPERTY_TAX_RATE / 0.016).toFixed(2)}%.
          </Typography>
          <Typography variant="body2" sx={{ lineHeight: 1.8, mb: 2 }}>
            Recent buyers pay 1% of close to full market value. That{" "}
            <strong>subsidizes</strong> long-time owners, who pay 1% of an
            assessed value far below what their property is worth.
          </Typography>
        </AccordionDetails>
      </Accordion>

      {/* About Prop 13 Accordion */}
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="h6" fontWeight={600}>
            How Prop 13 works
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Typography variant="body2" sx={{ lineHeight: 1.8, mb: 2 }}>
            <strong>Proposition 13</strong> (1978) amended the California
            Constitution to cap the base property tax at 1% of assessed value.
            Local voter-approved bonds are added on top. Assessed value can rise
            by at most 2% a year until the property changes hands or has new
            construction, which triggers a reassessment.
          </Typography>
          <Typography variant="body2" sx={{ lineHeight: 1.8, mb: 2 }}>
            So the tax depends on when you bought:
          </Typography>
          <Box sx={{ ml: 2, mb: 2 }}>
            <Typography variant="body2" sx={{ mb: 1 }}>
              <strong>Long-time owners</strong> pay tax on the price from
              decades ago, plus at most 2% a year.
            </Typography>
            <Typography variant="body2">
              <strong>New buyers</strong> pay tax on today's market value.
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ lineHeight: 1.8, mb: 2 }}>
            The same rule covers homes and commercial property.
          </Typography>
        </AccordionDetails>
      </Accordion>

      {/* Prop 19 Accordion */}
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="h6" fontWeight={600}>
            Inheriting a home or moving after 55 (Prop 19)
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Typography variant="body2" sx={{ lineHeight: 1.8, mb: 2 }}>
            <strong>Proposition 19</strong> (2020) changed when a low assessed
            value can be passed on or moved. This calculator doesn't include
            these rules.
          </Typography>
          <Typography variant="body2" sx={{ lineHeight: 1.8, mb: 2 }}>
            <strong>Inherited homes:</strong> a child keeps a parent's assessed
            value only if the home was the parent's main home and becomes the
            child's. If the home is worth over about $1 million more than its
            assessed value, part of the difference is added. Other inherited
            homes, such as rentals, are reassessed at market value.
          </Typography>
          <Typography variant="body2" sx={{ lineHeight: 1.8, mb: 2 }}>
            <strong>Moving at 55 or older:</strong> you can take your assessed
            value to a new main home anywhere in California, up to three times.
            You have to buy it within two years of selling the old one. If the
            new home costs more, some or all of the difference is added.
          </Typography>
          <Typography variant="body2" sx={{ lineHeight: 1.8, mb: 2 }}>
            See the{" "}
            <Link
              href="https://boe.ca.gov/Prop19/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Board of Equalization's Prop 19 page
            </Link>{" "}
            for the full rules and deadlines.
          </Typography>
        </AccordionDetails>
      </Accordion>
    </Box>
  );
};
