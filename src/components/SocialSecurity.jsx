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
import {
  calculateClaimingScenarios,
  formatAge,
  FULL_RETIREMENT_AGES,
} from "../utils/socialSecurity";
import { formatCurrency } from "../utils/formatters";
import {
  getEnumParam,
  getNumericParam,
  updateSearchParams as applySearchParams,
} from "../utils/urlParams";

import { STICKY_TOP } from "../constants/layout";
import { NumberField } from "./common/NumberField";
import { InputSection } from "./common/InputSection";
import { ResultCard } from "./common/ResultCard";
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
    fra: "67",
    lifeExpectancy: 85,
    description: "Typical lifetime earnings, lives to 85",
  },
  highEarner: {
    name: "Maximum earner",
    icon: <Star fontSize="small" />,
    pia: 4188,
    fra: "67",
    lifeExpectancy: 85,
    description: "Earned the taxable maximum every year (2027 top benefit)",
  },
  lowEarner: {
    name: "Low earner",
    icon: <People fontSize="small" />,
    pia: 1000,
    fra: "67",
    lifeExpectancy: 85,
    description: "Lower lifetime earnings, lives to 85",
  },
  shortLife: {
    name: "Shorter life",
    icon: <TrendingDown fontSize="small" />,
    pia: 2000,
    fra: "67",
    lifeExpectancy: 74,
    description: "Average earner who lives to 74",
  },
  longLife: {
    name: "Longer life",
    icon: <TrendingUp fontSize="small" />,
    pia: 2000,
    fra: "67",
    lifeExpectancy: 95,
    description: "Average earner who lives to 95",
  },
  custom: {
    name: "Custom",
    icon: <Calculate fontSize="small" />,
    pia: 3000,
    fra: "67",
    lifeExpectancy: 85,
    description: "Enter your own numbers",
  },
};

const NOT_INCLUDED = [
  {
    label: "Benefits for a surviving spouse",
    detail:
      "If you're the higher earner, waiting can also raise what your spouse gets after you die.",
  },
  {
    label: "Working while you claim early",
    detail:
      "Before the year you reach full retirement age, Social Security holds back $1 for every $2 you earn over $25,560 in 2027. Your benefit is raised later to make up for it.",
  },
  {
    label: "Income tax",
    detail:
      "Up to 85% of your benefits can be taxable, depending on your other income.",
  },
  {
    label: "A possible cut in 2032",
    detail:
      "If Congress doesn't act before the retirement trust fund runs out, benefits could drop by about 22%. See the Trust funds tab.",
  },
  {
    label: "Investment growth",
    detail:
      "Checks you claim early could be invested or used to avoid drawing down savings, which favors claiming earlier.",
  },
];

// --- Components ---

// Listed from the most common; keys are what the link stores.
const FRA_OPTIONS = ["67", "66-10", "66-8", "66-6"];
const LIFE_EXPECTANCY_BOUNDS = { min: 63, max: 120 };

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
  const [fra, setFra] = useState(
    getEnumParam(
      searchParams,
      "fra",
      FRA_OPTIONS,
      SOCIAL_SECURITY_PERSONAS[persona].fra,
    ),
  );
  const [lifeExpectancy, setLifeExpectancy] = useState(
    getNumericParam(
      searchParams,
      "lifeExpectancy",
      SOCIAL_SECURITY_PERSONAS[persona].lifeExpectancy,
      LIFE_EXPECTANCY_BOUNDS,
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
      lifeExpectancy: null,
    });
    const personaData = SOCIAL_SECURITY_PERSONAS[p];
    setPia(personaData.pia);
    setFra(personaData.fra);
    setLifeExpectancy(personaData.lifeExpectancy);
  };

  const handleInputChange = (key, value, setter) => {
    setter(value);
    applySearchParams(searchParams, setSearchParams, {
      // Write every input: "custom" has its own defaults, so a link with only
      // the edited one would open with different numbers.
      pia,
      fra,
      lifeExpectancy,
      [key]: value,
      persona: "custom",
    });
  };

  const fraMonths = FULL_RETIREMENT_AGES[fra].months;
  const fraLabel = FULL_RETIREMENT_AGES[fra].label;

  const results = useMemo(
    () => calculateClaimingScenarios({ pia, fraMonths, lifeExpectancy }),
    [pia, fraMonths, lifeExpectancy],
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
          label: `Claim at ${fraLabel}`,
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
    [results.labels, results.data62, results.dataFra, results.data70, fraLabel],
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
          text: "Total benefits received by age, in today's dollars",
          color: DARK_CHART_THEME.titleColor,
          font: { size: 14 },
        },
        legend: { labels: { color: DARK_CHART_THEME.textColor } },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.dataset.label}: ${formatCurrency(ctx.raw)}`,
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
            callback: (val) => formatCurrency(val),
          },
          grid: { color: DARK_CHART_THEME.gridColor },
        },
      },
    }),
    [],
  );

  return (
    <Box sx={{ flexGrow: 1, padding: 2 }}>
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
                    benefit is permanently{" "}
                    {FULL_RETIREMENT_AGES[fra].reductionAt62}% lower.
                  </Typography>
                </li>
                <li>
                  <Typography>
                    <strong>Full retirement age ({fraLabel}):</strong> You get
                    your full benefit, which Social Security calls your primary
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
              <Typography sx={{ mt: 2 }}>
                Totals are in today&apos;s dollars and run until the birthday
                you enter. Yearly cost-of-living adjustments (COLAs) are left
                out because they only keep your benefit level with prices.
              </Typography>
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
                      {...LIFE_EXPECTANCY_BOUNDS}
                      fullWidth
                    />
                  </Grid>
                  <Grid size={12}>
                    <TextField
                      select
                      label="Full retirement age"
                      value={fra}
                      onChange={(e) =>
                        handleInputChange("fra", e.target.value, setFra)
                      }
                      fullWidth
                    >
                      {FRA_OPTIONS.map((key) => (
                        <MenuItem key={key} value={key}>
                          {FULL_RETIREMENT_AGES[key].label} (
                          {FULL_RETIREMENT_AGES[key].born})
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                </Grid>
              </InputSection>
            </Grid>

            <Grid size={{ xs: 12, md: 7 }}>
              <Box sx={{ position: "sticky", top: STICKY_TOP }}>
                <ResultCard
                  title={
                    results.bestStrategy
                      ? `Highest total: ${results.bestStrategy}`
                      : "Enter your monthly benefit"
                  }
                  icon={<Timeline />}
                  valuePrefix=""
                  value={formatCurrency(results.highestValue)}
                  subtitle={`Total benefits by age ${lifeExpectancy}, in today's dollars`}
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
                          <strong>
                            At age {formatAge(results.breakEven62vsFra)},
                          </strong>{" "}
                          claiming at {fraLabel} pulls ahead of claiming at 62.
                        </Alert>
                      )}
                      {results.breakEvenFravs70 && (
                        <Alert
                          severity="success"
                          icon={<TrendingUp />}
                          sx={{ borderRadius: 2 }}
                        >
                          <strong>
                            At age {formatAge(results.breakEvenFravs70)},
                          </strong>{" "}
                          claiming at 70 pulls ahead of claiming at {fraLabel}.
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
                          {formatCurrency(results.benefit62)}
                          <Box
                            component="span"
                            sx={{ display: "inline-block" }}
                          >
                            /mo
                          </Box>
                        </Typography>
                        <Typography variant="caption">
                          Total: {formatCurrency(results.final62)}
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
                          Claim at {fraLabel}
                        </Typography>
                        <Typography
                          variant="h6"
                          sx={{ fontSize: { xs: "1rem", sm: "1.25rem" } }}
                        >
                          {formatCurrency(results.benefitFra)}
                          <Box
                            component="span"
                            sx={{ display: "inline-block" }}
                          >
                            /mo
                          </Box>
                        </Typography>
                        <Typography variant="caption">
                          Total: {formatCurrency(results.finalFra)}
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
                          {formatCurrency(results.benefit70)}
                          <Box
                            component="span"
                            sx={{ display: "inline-block" }}
                          >
                            /mo
                          </Box>
                        </Typography>
                        <Typography variant="caption">
                          Total: {formatCurrency(results.final70)}
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                  <Box sx={{ height: 300 }}>
                    <Line
                      data={claimingChartData}
                      options={claimingChartOptions}
                      aria-label={`Line chart of total benefits by age. By the end: ${formatCurrency(results.final62)} claiming at 62, ${formatCurrency(results.finalFra)} at ${fraLabel}, ${formatCurrency(results.final70)} at 70.`}
                    />
                  </Box>
                </ResultCard>
              </Box>
            </Grid>
          </Grid>

          <Box component="section" sx={{ mt: 4 }}>
            <Typography variant="h6" component="h2" sx={{ mb: 1 }}>
              What the totals leave out
            </Typography>
            <Box component="ul" sx={{ pl: 2.5, my: 0 }}>
              {NOT_INCLUDED.map(({ label, detail }) => (
                <Typography
                  key={label}
                  component="li"
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 1 }}
                >
                  <strong>{label}:</strong> {detail}
                </Typography>
              ))}
            </Box>
          </Box>
        </Box>
      )}

      {activeTab === 1 && <RoiTab />}

      {activeTab === 2 && <GenerationalTab />}

      {activeTab === 3 && <SolvencyTab />}
    </Box>
  );
}
