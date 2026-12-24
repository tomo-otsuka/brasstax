import React, { useState, useMemo } from "react";
import {
  Box,
  Typography,
  Grid,
  Tabs,
  Tab,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TextField,
  MenuItem,
} from "@mui/material";
import {
  ExpandMore as ExpandMoreIcon,
  People,
  Timeline,
  TrendingDown,
  TrendingUp,
  Star,
  Person,
  Calculate,
} from "@mui/icons-material";
import { Line } from "react-chartjs-2";
import { DARK_CHART_THEME } from "../utils/chartConfig";
import { calculateClaimingScenarios } from "../utils/socialSecurity";
import {
  getEnumParam,
  getNumericParam,
  updateSearchParams as applySearchParams,
} from "../utils/urlParams";

import { NumberField } from "./common/NumberField";
import { InputSection } from "./common/InputSection";
import { ResultCard } from "./common/ResultCard";
import { TaxYearBadge } from "./common/TaxYearBadge";
import { ShareButton } from "./common/ShareButton";
import { useUrlState, integerParam } from "./common/useUrlState";
import { usePageMeta } from "./common/usePageMeta";
import { RoiTab } from "./socialSecurity/RoiTab";
import { GenerationalTab } from "./socialSecurity/GenerationalTab";
import { SolvencyTab } from "./socialSecurity/SolvencyTab";

const SOCIAL_SECURITY_PERSONAS = {
  averageEarner: {
    name: "Average earner",
    icon: <Person fontSize="small" />,
    pia: 2000,
    fra: 67,
    lifeExpectancy: 85,
    cola: 2.4,
    description: "Typical lifetime earnings, lives to 85",
  },
  highEarner: {
    name: "Maximum earner",
    icon: <Star fontSize="small" />,
    pia: 4152,
    fra: 67,
    lifeExpectancy: 85,
    cola: 2.4,
    description: "Earned the taxable maximum every year (2026 top benefit)",
  },
  lowEarner: {
    name: "Low earner",
    icon: <People fontSize="small" />,
    pia: 1000,
    fra: 67,
    lifeExpectancy: 85,
    cola: 2.4,
    description: "Lower lifetime earnings, lives to 85",
  },
  shortLife: {
    name: "Shorter life",
    icon: <TrendingDown fontSize="small" />,
    pia: 2000,
    fra: 67,
    lifeExpectancy: 74,
    cola: 2.4,
    description: "Average earner who lives to 74",
  },
  longLife: {
    name: "Longer life",
    icon: <TrendingUp fontSize="small" />,
    pia: 2000,
    fra: 67,
    lifeExpectancy: 95,
    cola: 2.4,
    description: "Average earner who lives to 95",
  },
  custom: {
    name: "Custom",
    icon: <Calculate fontSize="small" />,
    pia: 3000,
    fra: 67,
    lifeExpectancy: 85,
    cola: 2.4,
    description: "Enter your own numbers",
  },
};

// --- Components ---

const SOCIAL_SECURITY_PERSONA_KEYS = Object.keys(SOCIAL_SECURITY_PERSONAS);

export function SocialSecurity({
  searchParams,
  setSearchParams,
  showSnackbar,
}) {
  usePageMeta({
    title: "Social Security",
    description:
      "Compare claiming Social Security at 62, full retirement age or 70, and see who gets the most back and when the trust funds are projected to run out.",
  });

  const persona = getEnumParam(
    searchParams,
    "persona",
    SOCIAL_SECURITY_PERSONA_KEYS,
    "averageEarner",
  );

  const [pia, setPia] = useState(
    getNumericParam(
      searchParams,
      "pia",
      SOCIAL_SECURITY_PERSONAS[persona].pia,
      { min: 0, max: 20000 },
    ),
  );
  const [fra, setFra] = useState(() => {
    const val = getNumericParam(
      searchParams,
      "fra",
      SOCIAL_SECURITY_PERSONAS[persona].fra,
    );
    return val === 66 || val === 67 ? val : 67;
  });
  const [cola, setCola] = useState(
    getNumericParam(
      searchParams,
      "cola",
      SOCIAL_SECURITY_PERSONAS[persona].cola,
      { min: 0, max: 20 },
    ),
  );
  const [lifeExpectancy, setLifeExpectancy] = useState(
    getNumericParam(
      searchParams,
      "lifeExpectancy",
      SOCIAL_SECURITY_PERSONAS[persona].lifeExpectancy,
      { min: 62, max: 120 },
    ),
  );

  const url = { searchParams, setSearchParams };
  const [activeTab, setActiveTab] = useUrlState(
    url,
    "tab",
    integerParam(0, { min: 0, max: 3 }),
  );

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handlePersonaChange = (p) => {
    applySearchParams(searchParams, setSearchParams, {
      persona: p,
      pia: null,
      fra: null,
      cola: null,
      lifeExpectancy: null,
    });
    const personaData = SOCIAL_SECURITY_PERSONAS[p];
    setPia(personaData.pia);
    setFra(personaData.fra);
    setCola(personaData.cola);
    setLifeExpectancy(personaData.lifeExpectancy);
  };

  const handleInputChange = (key, value, setter) => {
    setter(value);
    applySearchParams(searchParams, setSearchParams, {
      [key]: value,
      persona: "custom",
    });
  };

  const results = useMemo(
    () => calculateClaimingScenarios({ pia, fra, cola, lifeExpectancy }),
    [pia, fra, cola, lifeExpectancy],
  );

  const claimingChartData = useMemo(
    () => ({
      labels: results.labels,
      datasets: [
        {
          label: "Claim at 62",
          data: results.data62,
          borderColor: "#ec4899",
          backgroundColor: "rgba(236, 72, 153, 0.1)",
          borderWidth: 3,
          fill: true,
          tension: 0.4,
        },
        {
          label: `Claim at ${fra}`,
          data: results.dataFra,
          borderColor: "#d4af57",
          backgroundColor: "rgba(212, 175, 87, 0.12)",
          borderWidth: 3,
          fill: true,
          tension: 0.4,
        },
        {
          label: "Claim at 70",
          data: results.data70,
          borderColor: "#60a5fa",
          backgroundColor: "rgba(96, 165, 250, 0.12)",
          borderWidth: 3,
          fill: true,
          tension: 0.4,
        },
      ],
    }),
    [results.labels, results.data62, results.dataFra, results.data70, fra],
  );

  const claimingChartOptions = useMemo(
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
          text: "Total benefits received by age",
          color: DARK_CHART_THEME.titleColor,
          font: { size: 16 },
        },
        legend: { labels: { color: DARK_CHART_THEME.textColor } },
        tooltip: {
          callbacks: {
            label: (ctx) =>
              `${ctx.dataset.label}: $${Math.round(ctx.raw).toLocaleString()}`,
          },
        },
      },
      scales: {
        x: {
          title: {
            display: true,
            text: "Age",
            color: DARK_CHART_THEME.textColor,
          },
          ticks: { color: DARK_CHART_THEME.tickColor },
          grid: { color: DARK_CHART_THEME.gridColor },
        },
        y: {
          title: {
            display: true,
            text: "Total benefits ($)",
            color: DARK_CHART_THEME.textColor,
          },
          ticks: {
            color: DARK_CHART_THEME.tickColor,
            callback: (val) => "$" + val.toLocaleString(),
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
              <Typography
                variant="h3"
                component="h1"
                sx={{
                  background:
                    "linear-gradient(135deg, #ffffff 0%, #8b5cf6 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  fontWeight: 900,
                  letterSpacing: "-0.02em",
                  fontSize: { xs: "1.8rem", md: "2.5rem" },
                }}
              >
                Social Security
              </Typography>
              <TaxYearBadge />
            </Box>
            <Typography variant="body2" color="text.secondary">
              See when to claim, who gets the most back, and how long the money
              lasts
            </Typography>
          </Grid>
          <Grid>
            <ShareButton onCopy={showSnackbar} variant="contained" />
          </Grid>
        </Grid>
      </Box>

      <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          aria-label="Social Security topics"
        >
          <Tab label="When to claim" />
          <Tab label="Return on taxes paid" />
          <Tab label="By generation" />
          <Tab label="Trust funds" />
        </Tabs>
      </Box>

      {activeTab === 0 && (
        <Box>
          <Accordion sx={{ mb: 3 }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="h6">How this works</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography sx={{ mb: 2 }}>
                This tool adds up the <strong>total benefits</strong> you'd
                receive over your life if you claimed at different ages. Waiting
                until 70 gives you the biggest monthly check, but it takes years
                to make up for the checks you skipped.
              </Typography>
              <ul>
                <li>
                  <Typography>
                    <strong>Age 62:</strong> The earliest you can claim. Your
                    benefit is permanently {fra === 67 ? 30 : 25}% lower.
                  </Typography>
                </li>
                <li>
                  <Typography>
                    <strong>Full retirement age ({fra}):</strong> You get your
                    full benefit, which Social Security calls your primary
                    insurance amount (PIA).
                  </Typography>
                </li>
                <li>
                  <Typography>
                    <strong>Age 70:</strong> The largest benefit. It grows by 8%
                    of your full benefit for each year you wait past full
                    retirement age.
                  </Typography>
                </li>
              </ul>
            </AccordionDetails>
          </Accordion>

          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 5 }}>
              <InputSection title="Your numbers">
                <TextField
                  select
                  variant="filled"
                  label="Start from an example"
                  value={persona}
                  onChange={(e) => handlePersonaChange(e.target.value)}
                  fullWidth
                  sx={{
                    mb: 3,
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
                  {Object.entries(SOCIAL_SECURITY_PERSONAS).map(([key, p]) => (
                    <MenuItem key={key} value={key}>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
                      >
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
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <NumberField
                      label="Full monthly benefit ($)"
                      value={pia}
                      onValueChange={(v) => handleInputChange("pia", v, setPia)}
                      min={0}
                      max={20000}
                      fullWidth
                      inputProps={{ step: 100 }}
                      helperText="At full retirement age. Your Social Security statement shows it."
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      select
                      label="Full retirement age"
                      value={fra}
                      onChange={(e) =>
                        handleInputChange("fra", Number(e.target.value), setFra)
                      }
                      fullWidth
                    >
                      <MenuItem value={66}>66 (born 1943–1954)</MenuItem>
                      <MenuItem value={67}>67 (born 1960 or later)</MenuItem>
                    </TextField>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <NumberField
                      label="Age you expect to live to"
                      value={lifeExpectancy}
                      onValueChange={(v) =>
                        handleInputChange(
                          "lifeExpectancy",
                          v,
                          setLifeExpectancy,
                        )
                      }
                      min={62}
                      max={120}
                      fullWidth
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <NumberField
                      label="Yearly increase (%)"
                      value={cola}
                      onValueChange={(v) =>
                        handleInputChange("cola", v, setCola)
                      }
                      min={0}
                      max={20}
                      fullWidth
                      inputProps={{ step: 0.1 }}
                      helperText="Cost-of-living adjustment (COLA)"
                    />
                  </Grid>
                </Grid>
              </InputSection>
            </Grid>

            <Grid size={{ xs: 12, md: 7 }}>
              <Box sx={{ position: "sticky", top: "1rem" }}>
                <ResultCard
                  title={`Highest total: ${results.bestStrategy}`}
                  icon={<Timeline />}
                  value={results.highestValue}
                  subtitle={`Total benefits by age ${lifeExpectancy}`}
                >
                  {(results.breakEven62vsFra || results.breakEvenFravs70) && (
                    <Box
                      sx={{
                        mb: 3,
                        display: "flex",
                        flexDirection: "column",
                        gap: 1,
                      }}
                    >
                      {results.breakEven62vsFra && (
                        <Alert
                          severity="info"
                          icon={<Timeline />}
                          sx={{ borderRadius: 2 }}
                        >
                          <strong>At age {results.breakEven62vsFra},</strong>{" "}
                          claiming at {fra} pulls ahead of claiming at 62.
                        </Alert>
                      )}
                      {results.breakEvenFravs70 && (
                        <Alert
                          severity="success"
                          icon={<TrendingUp />}
                          sx={{ borderRadius: 2 }}
                        >
                          <strong>At age {results.breakEvenFravs70},</strong>{" "}
                          claiming at 70 pulls ahead of claiming at {fra}.
                        </Alert>
                      )}
                    </Box>
                  )}
                  <Grid container spacing={2} sx={{ mb: 2 }}>
                    <Grid size={{ xs: 4 }}>
                      <Box
                        sx={{
                          p: 1,
                          borderRadius: 1,
                          bgcolor: "rgba(236, 72, 153, 0.1)",
                          border: "1px solid rgba(236, 72, 153, 0.3)",
                        }}
                      >
                        <Typography variant="subtitle2" color="textSecondary">
                          Claim at 62
                        </Typography>
                        <Typography
                          variant="h6"
                          sx={{ fontSize: { xs: "1rem", sm: "1.25rem" } }}
                        >
                          ${Math.round(results.benefit62).toLocaleString()}
                          <Box
                            component="span"
                            sx={{ display: "inline-block" }}
                          >
                            /mo
                          </Box>
                        </Typography>
                        <Typography variant="caption">
                          Total: ${Math.round(results.final62).toLocaleString()}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid size={{ xs: 4 }}>
                      <Box
                        sx={{
                          p: 1,
                          borderRadius: 1,
                          bgcolor: "rgba(212, 175, 87, 0.1)",
                          border: "1px solid rgba(212, 175, 87, 0.3)",
                        }}
                      >
                        <Typography variant="subtitle2" color="textSecondary">
                          Claim at {fra}
                        </Typography>
                        <Typography
                          variant="h6"
                          sx={{ fontSize: { xs: "1rem", sm: "1.25rem" } }}
                        >
                          ${Math.round(results.benefitFra).toLocaleString()}
                          <Box
                            component="span"
                            sx={{ display: "inline-block" }}
                          >
                            /mo
                          </Box>
                        </Typography>
                        <Typography variant="caption">
                          Total: $
                          {Math.round(results.finalFra).toLocaleString()}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid size={{ xs: 4 }}>
                      <Box
                        sx={{
                          p: 1,
                          borderRadius: 1,
                          bgcolor: "rgba(96, 165, 250, 0.1)",
                          border: "1px solid rgba(96, 165, 250, 0.3)",
                        }}
                      >
                        <Typography variant="subtitle2" color="textSecondary">
                          Claim at 70
                        </Typography>
                        <Typography
                          variant="h6"
                          sx={{ fontSize: { xs: "1rem", sm: "1.25rem" } }}
                        >
                          ${Math.round(results.benefit70).toLocaleString()}
                          <Box
                            component="span"
                            sx={{ display: "inline-block" }}
                          >
                            /mo
                          </Box>
                        </Typography>
                        <Typography variant="caption">
                          Total: ${Math.round(results.final70).toLocaleString()}
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                  <Box sx={{ height: 300 }}>
                    <Line
                      data={claimingChartData}
                      options={claimingChartOptions}
                    />
                  </Box>
                </ResultCard>
              </Box>
            </Grid>
          </Grid>
        </Box>
      )}

      {activeTab === 1 && <RoiTab />}

      {activeTab === 2 && <GenerationalTab />}

      {activeTab === 3 && <SolvencyTab />}
    </Box>
  );
}
