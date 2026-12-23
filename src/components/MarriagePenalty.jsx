import React, { useState, useMemo } from "react";
import { NumberField } from "./common/NumberField";
import {
  JurisdictionEnum,
  STATE_VALUES,
  STATE_JURISDICTIONS,
} from "../constants";
import { calculateMarriagePenalty } from "../utils/marriagePenalty";
import { useUrlState, numberParam, enumParam } from "./common/useUrlState";
import { useCityTax } from "./common/useCityTax";
import { CityTaxField } from "./common/CityTaxField";
import { usePageMeta } from "./common/usePageMeta";
import { MarriageImpactTab } from "./marriagePenalty/MarriageImpactTab";
import { FilingOptimizationTab } from "./marriagePenalty/FilingOptimizationTab";
import {
  Grid,
  Box,
  Typography,
  TextField,
  MenuItem,
  Card,
  CardContent,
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

  const url = { searchParams, setSearchParams };
  const [ordinaryIncome1, setOrdinaryIncome1] = useUrlState(
    url,
    "ordinaryIncome1",
    numberParam(75000, { min: 0 }),
  );
  const [shortTermCapitalGains1, setShortTermCapitalGains1] = useUrlState(
    url,
    "shortTermCapitalGains1",
    numberParam(5000),
  );
  const [longTermCapitalGains1, setLongTermCapitalGains1] = useUrlState(
    url,
    "longTermCapitalGains1",
    numberParam(10000),
  );
  const [ordinaryIncome2, setOrdinaryIncome2] = useUrlState(
    url,
    "ordinaryIncome2",
    numberParam(75000, { min: 0 }),
  );
  const [shortTermCapitalGains2, setShortTermCapitalGains2] = useUrlState(
    url,
    "shortTermCapitalGains2",
    numberParam(0),
  );
  const [longTermCapitalGains2, setLongTermCapitalGains2] = useUrlState(
    url,
    "longTermCapitalGains2",
    numberParam(0),
  );
  const [selectedState, setSelectedState] = useUrlState(
    url,
    "selectedState",
    enumParam(STATE_VALUES, JurisdictionEnum.CALIFORNIA.name),
  );
  const {
    city,
    hasCities,
    fieldProps: cityFieldProps,
  } = useCityTax(url, selectedState);
  const [tabValue, setTabValue] = useState(0);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const { tax1, tax2, taxMarried, taxMFSCombined, taxDifference } = useMemo(
    () =>
      calculateMarriagePenalty(
        {
          ordinaryIncome: ordinaryIncome1,
          shortTermCapitalGains: shortTermCapitalGains1,
          longTermCapitalGains: longTermCapitalGains1,
        },
        {
          ordinaryIncome: ordinaryIncome2,
          shortTermCapitalGains: shortTermCapitalGains2,
          longTermCapitalGains: longTermCapitalGains2,
        },
        selectedState,
        city,
      ),
    [
      ordinaryIncome1,
      shortTermCapitalGains1,
      longTermCapitalGains1,
      ordinaryIncome2,
      shortTermCapitalGains2,
      longTermCapitalGains2,
      selectedState,
      city,
    ],
  );

  return (
    <Box component="main" sx={{ flexGrow: 1, padding: 2 }}>
      <Box component="header" sx={{ mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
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
              <Grid size={{ xs: 12, md: hasCities ? 3 : 2 }}>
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
                  onChange={(e) => setSelectedState(e.target.value)}
                  fullWidth
                  size="small"
                  variant="filled"
                  hiddenLabel
                  inputProps={{ "aria-label": "State Jurisdiction" }}
                >
                  {STATE_JURISDICTIONS.map((state) => (
                    <MenuItem key={state.name} value={state.name}>
                      {state.readable}
                    </MenuItem>
                  ))}
                </TextField>
                {hasCities && (
                  <Box sx={{ mt: 1.5 }}>
                    <CityTaxField {...cityFieldProps} />
                  </Box>
                )}
              </Grid>

              <Grid size={{ xs: 12, md: hasCities ? 4.5 : 5 }}>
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
                    <NumberField
                      label="Income"
                      value={ordinaryIncome1}
                      onValueChange={setOrdinaryIncome1}
                      min={0}
                      fullWidth
                      size="small"
                    />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 4 }}>
                    <NumberField
                      label="ST Gains"
                      value={shortTermCapitalGains1}
                      onValueChange={setShortTermCapitalGains1}
                      fullWidth
                      size="small"
                    />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 4 }}>
                    <NumberField
                      label="LT Gains"
                      value={longTermCapitalGains1}
                      onValueChange={setLongTermCapitalGains1}
                      fullWidth
                      size="small"
                    />
                  </Grid>
                </Grid>
              </Grid>

              <Grid size={{ xs: 12, md: hasCities ? 4.5 : 5 }}>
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
                    <NumberField
                      label="Income"
                      value={ordinaryIncome2}
                      onValueChange={setOrdinaryIncome2}
                      min={0}
                      fullWidth
                      size="small"
                    />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 4 }}>
                    <NumberField
                      label="ST Gains"
                      value={shortTermCapitalGains2}
                      onValueChange={setShortTermCapitalGains2}
                      fullWidth
                      size="small"
                    />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 4 }}>
                    <NumberField
                      label="LT Gains"
                      value={longTermCapitalGains2}
                      onValueChange={setLongTermCapitalGains2}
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
          variant="scrollable"
          scrollButtons="auto"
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
        <MarriageImpactTab
          tax1={tax1}
          tax2={tax2}
          taxMarried={taxMarried}
          taxDifference={taxDifference}
        />
      </TabPanel>

      {/* TAB 2: FILING OPTIMIZATION */}
      <TabPanel value={tabValue} index={1}>
        <FilingOptimizationTab
          taxMFSCombined={taxMFSCombined}
          taxMarried={taxMarried}
        />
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
            <Typography variant="body2">
              A city tax applies to both people. Living in one taxed city while
              working in another isn't modeled.
            </Typography>
          </AccordionDetails>
        </Accordion>
      </Box>
    </Box>
  );
}
