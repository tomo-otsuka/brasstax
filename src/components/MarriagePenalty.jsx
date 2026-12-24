import React, { useMemo } from "react";
import { NumberField } from "./common/NumberField";
import {
  JurisdictionEnum,
  STATE_VALUES,
  STATE_JURISDICTIONS,
} from "../constants";
import {
  calculateMarriagePenalty,
  isCommunityPropertyState,
} from "../utils/marriagePenalty";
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

import { TaxYearPicker } from "./common/TaxYearPicker";
import { useTaxYear } from "./common/useTaxYear";
import { AwaitingFiguresNote } from "./common/AwaitingFiguresNote";
import { ShareButton } from "./common/ShareButton";

// Tabs in order, as named in the URL.
const TABS = ["single", "separate"];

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
    title: "Marriage Penalty",
    description:
      "Find out whether getting married raises or lowers your combined tax bill, and whether to file jointly or separately.",
  });

  const { taxYear, setTaxYear, url } = useTaxYear({
    searchParams,
    setSearchParams,
  });
  const [ordinaryIncome1, setOrdinaryIncome1] = useUrlState(
    url,
    "ordinaryIncome1",
    numberParam(150000, { min: 0 }),
  );
  const [shortTermCapitalGains1, setShortTermCapitalGains1] = useUrlState(
    url,
    "shortTermCapitalGains1",
    numberParam(0),
  );
  const [longTermCapitalGains1, setLongTermCapitalGains1] = useUrlState(
    url,
    "longTermCapitalGains1",
    numberParam(0),
  );
  const [ordinaryIncome2, setOrdinaryIncome2] = useUrlState(
    url,
    "ordinaryIncome2",
    numberParam(50000, { min: 0 }),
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
  } = useCityTax(url, selectedState, taxYear);
  const [tab, setTab] = useUrlState(url, "tab", enumParam(TABS, TABS[0]));
  const tabValue = TABS.indexOf(tab);

  const handleTabChange = (event, newValue) => {
    setTab(TABS[newValue]);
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
        taxYear,
      ),
    [
      taxYear,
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
                Marriage Penalty
              </Typography>
              <TaxYearPicker taxYear={taxYear} onChange={setTaxYear} />
            </Box>
            <Typography variant="body2" color="text.secondary">
              See whether being married raises or lowers your combined tax bill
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
                    State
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
                  inputProps={{ "aria-label": "State" }}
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
                      label="Ordinary income"
                      value={ordinaryIncome1}
                      onValueChange={setOrdinaryIncome1}
                      min={0}
                      fullWidth
                      size="small"
                    />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 4 }}>
                    <NumberField
                      label="Short-term gains"
                      value={shortTermCapitalGains1}
                      onValueChange={setShortTermCapitalGains1}
                      fullWidth
                      size="small"
                    />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 4 }}>
                    <NumberField
                      label="Long-term gains"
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
                      label="Ordinary income"
                      value={ordinaryIncome2}
                      onValueChange={setOrdinaryIncome2}
                      min={0}
                      fullWidth
                      size="small"
                    />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 4 }}>
                    <NumberField
                      label="Short-term gains"
                      value={shortTermCapitalGains2}
                      onValueChange={setShortTermCapitalGains2}
                      fullWidth
                      size="small"
                    />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 4 }}>
                    <NumberField
                      label="Long-term gains"
                      value={longTermCapitalGains2}
                      onValueChange={setLongTermCapitalGains2}
                      fullWidth
                      size="small"
                    />
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: { xs: 2, md: 2.5 } }}
            >
              Assumes you take the standard deduction and have no children or
              other dependents. Children, itemizing or the Earned Income Tax
              Credit can change the answer a lot.
            </Typography>
            <AwaitingFiguresNote
              states={[selectedState]}
              taxYear={taxYear}
              sx={{ mt: 2 }}
            />
          </CardContent>
        </Card>
      </Box>

      <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          aria-label="Comparisons"
        >
          <Tab
            id="simple-tab-0"
            aria-controls="simple-tabpanel-0"
            label="Married vs single"
          />
          <Tab
            id="simple-tab-1"
            aria-controls="simple-tabpanel-1"
            label="Filing jointly vs separately"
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
          splitsIncome={isCommunityPropertyState(selectedState)}
        />
      </TabPanel>

      {/* About Section */}
      <Box sx={{ mt: 4 }}>
        <Accordion variant="outlined">
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography sx={{ fontWeight: 600 }}>How this works</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography sx={{ mb: 2 }}>
              A <strong>marriage penalty</strong> is the extra tax a couple pays
              on a joint return compared with what they'd pay in total as two
              single people. If they pay less, it's a{" "}
              <strong>marriage bonus</strong>.
            </Typography>
            <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
              What about filing separately?
            </Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              Once you're married you can't file as single, but you can file two
              separate returns. The second tab compares that with a joint
              return. Filing separately rules out many credits and deductions.
            </Typography>
            <Typography
              variant="subtitle1"
              sx={{ fontWeight: 700 }}
              gutterBottom
            >
              Why does this happen?
            </Typography>
            <Typography sx={{ mb: 2 }}>
              Some joint brackets and limits are less than double the single
              ones, so two people with similar incomes can end up in a higher
              bracket together. Couples with very different incomes often pay
              less, because the lower earner's unused lower brackets cover some
              of the higher earner's income.
            </Typography>
            <Typography sx={{ mb: 2 }}>
              Children matter too. An unmarried parent may be able to file as
              head of household, which has wider brackets and a bigger standard
              deduction, and loses that by marrying. This page doesn't include
              that, tax credits for children or the Earned Income Tax Credit.
            </Typography>
            <Typography
              variant="subtitle1"
              sx={{ fontWeight: 700 }}
              gutterBottom
            >
              How are state taxes handled?
            </Typography>
            <Typography sx={{ mb: 2 }}>
              Some states shrink the penalty by taxing each spouse's income
              separately on one return, or with a credit or deduction for
              two-earner couples. The joint totals include these, and assume you
              pick whichever costs less.
              <br />
              <br />
              <a
                href="https://www.irs.gov/filing/federal-income-tax-rates-and-brackets"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "inherit" }}
              >
                Source: IRS federal income tax rates and brackets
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
