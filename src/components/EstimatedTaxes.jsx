import React, { useMemo, useRef, useState } from "react";
import { NumberField } from "./common/NumberField";
import {
  FilingStatusEnum,
  DeductionTypeEnum,
  JurisdictionEnum,
  JurisdictionNameToEnum,
  TimePeriodEnum,
  JURISDICTION_VALUES,
  FILING_STATUS_VALUES,
  DEDUCTION_TYPE_VALUES,
} from "../constants";
import { STICKY_TOP } from "../constants/layout";
import { STATES_COLLECTING_LOCAL_TAX } from "../data/cityTaxData";
import { getEstimatedPaymentRules } from "../data/estimatedPaymentRules";
import { STATE_SENIOR_RULES } from "../data/stateSeniorRules";
import { calculateEstimatedTaxes, nextPayment } from "../utils/estimatedTaxes";
import { formatLongDate } from "../utils/formatters";
import {
  useUrlState,
  numberParam,
  integerParam,
  enumParam,
  booleanParam,
} from "./common/useUrlState";
import { useCityTax } from "./common/useCityTax";
import { CityTaxField } from "./common/CityTaxField";
import { usePageMeta } from "./common/usePageMeta";
import { PaymentBar } from "./estimatedTaxes/PaymentBar";
import { PaymentSummary } from "./estimatedTaxes/PaymentSummary";
import {
  Box,
  Grid,
  TextField,
  MenuItem,
  Checkbox,
  FormControlLabel,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";
import {
  ExpandMore as ExpandMoreIcon,
  Settings as SettingsIcon,
  AccountBalance as IncomeIcon,
  TuneRounded as AdjustmentsIcon,
  History as PriorYearIcon,
} from "@mui/icons-material";
import { InputSection } from "./common/InputSection";
import { PageHeader } from "./common/PageHeader";
import { useTaxYear } from "./common/useTaxYear";
import { AwaitingFiguresNote } from "./common/AwaitingFiguresNote";

const AMOUNT_PROPS = { fullWidth: true, inputProps: { step: 1000 } };

export const EstimatedTaxes = ({
  searchParams,
  setSearchParams,
  showSnackbar,
}) => {
  usePageMeta({
    title: "Estimated Taxes",
    description:
      "Estimate your quarterly federal or state tax payments and check how much avoids an underpayment penalty.",
  });

  // Open on the next payment. Links made before the page did that leave out the
  // period when it is the first one.
  const [next] = useState(() => nextPayment(new Date()));
  const [defaultTimePeriod] = useState(() =>
    searchParams?.toString() ? TimePeriodEnum.FIRST.name : next.timePeriod,
  );
  const periodUrl = {
    searchParams,
    // Keep the period in every link, because the default changes with the date.
    setSearchParams: (params, options) => {
      if (!params.has("timePeriod")) {
        params.set("timePeriod", defaultTimePeriod);
      }
      setSearchParams?.(params, options);
    },
  };
  const { taxYear, setTaxYear, url } = useTaxYear(periodUrl, next.taxYear);
  const [jurisdiction, setJurisdiction] = useUrlState(
    url,
    "jurisdiction",
    enumParam(JURISDICTION_VALUES, JurisdictionEnum.FEDERAL.name),
  );
  const [filingStatus, setFilingStatus] = useUrlState(
    url,
    "filingStatus",
    enumParam(FILING_STATUS_VALUES, FilingStatusEnum.SINGLE.name),
  );
  const [timePeriod, setTimePeriod] = useUrlState(
    url,
    "timePeriod",
    integerParam(defaultTimePeriod, { min: 0, max: 3 }),
  );
  const [selfEmploymentIncome, setSelfEmploymentIncome] = useUrlState(
    url,
    "selfEmploymentIncome",
    numberParam(0, { min: 0 }),
  );
  // Older links have one "ordinaryIncome", which was taxed as wages.
  const [wages, setWages] = useUrlState(
    url,
    "ordinaryIncome",
    numberParam(0, { min: 0 }),
  );
  const [sameEarner, setSameEarner] = useUrlState(
    url,
    "sameEarner",
    booleanParam(false),
  );
  const [over65, setOver65] = useUrlState(
    url,
    "over65",
    integerParam(0, { min: 0, max: 2 }),
  );
  const {
    city,
    hasCities,
    fieldProps: cityFieldProps,
  } = useCityTax(
    url,
    STATES_COLLECTING_LOCAL_TAX.has(jurisdiction) ? jurisdiction : null,
    taxYear,
  );
  const [investmentIncome, setInvestmentIncome] = useUrlState(
    url,
    "investmentIncome",
    numberParam(0, { min: 0 }),
  );
  const [otherIncome, setOtherIncome] = useUrlState(
    url,
    "otherIncome",
    numberParam(0, { min: 0 }),
  );
  const [expectedIncome, setExpectedIncome] = useUrlState(
    url,
    "expectedIncome",
    numberParam(null, { min: 0 }),
  );
  const [shortTermCapitalGains, setShortTermCapitalGains] = useUrlState(
    url,
    "shortTermCapitalGains",
    numberParam(0),
  );
  const [longTermCapitalGains, setLongTermCapitalGains] = useUrlState(
    url,
    "longTermCapitalGains",
    numberParam(0),
  );
  const [deductionType, setDeductionType] = useUrlState(
    url,
    "deductionType",
    enumParam(DEDUCTION_TYPE_VALUES, DeductionTypeEnum.STANDARD.name),
  );
  const [itemizedDeductions, setItemizedDeductions] = useUrlState(
    url,
    "itemizedDeductions",
    numberParam(0, { min: 0 }),
  );
  const [taxCreditsAnnual, setTaxCreditsAnnual] = useUrlState(
    url,
    "taxCreditsAnnual",
    numberParam(0, { min: 0 }),
  );
  const [includePriorYearCalculation, setIncludePriorYearCalculation] =
    useUrlState(url, "includePriorYearCalculation", booleanParam(false));
  const [priorYearAgi, setPriorYearAgi] = useUrlState(
    url,
    "priorYearAgi",
    numberParam(null, { min: 0 }),
  );
  const [priorYearTax, setPriorYearTax] = useUrlState(
    url,
    "priorYearTax",
    numberParam(null, { min: 0 }),
  );
  const [withholding, setWithholding] = useUrlState(
    url,
    "withholding",
    numberParam(0, { min: 0 }),
  );

  const results = useMemo(
    () =>
      calculateEstimatedTaxes({
        taxYear,
        jurisdiction,
        filingStatus,
        timePeriod,
        selfEmploymentIncome,
        wages,
        sameEarner,
        people65: over65,
        city,
        investmentIncome,
        otherIncome,
        shortTermCapitalGains,
        longTermCapitalGains,
        expectedIncome,
        deductionType,
        itemizedDeductions,
        taxCreditsAnnual,
        includePriorYearCalculation,
        priorYearAgi,
        priorYearTax,
        withholding,
      }),
    [
      taxYear,
      jurisdiction,
      filingStatus,
      timePeriod,
      selfEmploymentIncome,
      wages,
      sameEarner,
      over65,
      city,
      investmentIncome,
      otherIncome,
      shortTermCapitalGains,
      longTermCapitalGains,
      expectedIncome,
      deductionType,
      itemizedDeductions,
      taxCreditsAnnual,
      includePriorYearCalculation,
      priorYearAgi,
      priorYearTax,
      withholding,
    ],
  );

  const summaryRef = useRef(null);
  const { readable: place } = JurisdictionNameToEnum[jurisdiction];
  const rules = getEstimatedPaymentRules(jurisdiction, taxYear);
  const period = Object.values(TimePeriodEnum).find(
    ({ name }) => name === timePeriod,
  );
  const isFederal = jurisdiction === JurisdictionEnum.FEDERAL.name;
  const hasAgeRules =
    isFederal || Boolean(STATE_SENIOR_RULES[taxYear][jurisdiction]);
  const isLastPeriod = timePeriod === TimePeriodEnum.FOURTH.name;
  const isJoint = filingStatus === FilingStatusEnum.MARRIED_FILING_JOINTLY.name;
  const showsSameEarner =
    isJoint && isFederal && selfEmploymentIncome > 0 && wages > 0;

  return (
    <Box sx={{ flexGrow: 1, padding: 2 }}>
      <PageHeader
        title="Estimated Taxes"
        subtitle="Estimate how much to pay the IRS or your state during the year"
        taxYear={taxYear}
        onTaxYearChange={setTaxYear}
        onCopy={showSnackbar}
      />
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
            If you're self-employed or have other income with no tax withheld,
            you usually have to pay tax during the year instead of all at once
            when you file. This tool estimates how much is due by each payment
            date.
          </Typography>
          <Typography variant="h6" gutterBottom>
            How the payment is estimated
          </Typography>
          <Typography sx={{ mb: 2 }}>
            It uses the <strong>annualized income method</strong>: your income
            so far is projected to a full year, the tax is worked out on that
            projection, and the payment is the share of that tax due by the
            payment date. A one-time gain is projected too, so if you enter the
            income you expect for the whole year, the tool also works out the
            tax on that and uses the lower amount.
          </Typography>
          <Typography sx={{ mb: 2 }}>
            Federal tax includes self-employment tax on your profit, and takes
            off half of it and the 20% deduction for business income (at least
            about $400 once your profit passes about $1,000, and assuming you
            have no employees). Social Security and Medicare tax withheld from
            wages isn't part of estimated tax, so it's left out.
          </Typography>
          <Typography sx={{ mb: 2 }}>
            If you're 65 or older, federal tax also takes off the larger
            standard deduction and the senior deduction of up to $6,000 a
            person. The senior deduction runs through 2028. It shrinks once your
            income passes $75,000 ($150,000 on a joint return), and you can't
            take it if you're married filing separately.
          </Typography>
          <Typography sx={{ mb: 2 }}>
            State results include what your state gives everyone 65 or older,
            such as a larger deduction or a credit. They leave out breaks that
            are only for pensions, retirement account withdrawals or Social
            Security, or that start at another age, such as Michigan's at 67. If
            you qualify for one of those, leave the untaxed part out of your
            income. Georgia's exclusion covers investment income too, so it's
            included.
          </Typography>
          <Typography sx={{ mb: 2 }}>
            If you itemize and reach the 37% federal bracket, your deductions
            are reduced so that they save you at most 35 cents per dollar.
          </Typography>
          <Typography sx={{ mb: 2 }}>
            In Maryland, Indiana and New York, you can add your county or city
            tax, because you pay it along with your state payments. Cities in
            other states collect their own.
          </Typography>
          <Typography sx={{ mb: 2 }}>
            <a
              href="https://www.irs.gov/publications/p505"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "inherit" }}
            >
              Source: IRS Publication 505, annualized income installment method
            </a>
          </Typography>
          <Typography variant="h6" gutterBottom>
            How to avoid a penalty
          </Typography>
          <Typography sx={{ mb: 2 }}>
            You generally avoid a federal penalty by paying at least 90% of this
            year's tax. Paying 100% of last year's tax also works, or 110% if
            last year's adjusted gross income (AGI) was over $150,000 ($75,000
            if married filing separately). This is called the{" "}
            <strong>prior-year safe harbor</strong>. There's usually no penalty
            if you owe less than $1,000 after withholding. States set their own
            percentages, limits and due dates, and the tool uses the ones for
            the state you pick.
          </Typography>
        </AccordionDetails>
      </Accordion>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12 }}>
              <InputSection title="Your situation" icon={<SettingsIcon />}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      select
                      label="Federal or state"
                      value={jurisdiction}
                      onChange={(e) => setJurisdiction(e.target.value)}
                      fullWidth
                    >
                      {Object.values(JurisdictionEnum).map((option) => (
                        <MenuItem key={option.name} value={option.name}>
                          {option.readable}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      select
                      label="Filing status"
                      value={filingStatus}
                      onChange={(e) => setFilingStatus(e.target.value)}
                      fullWidth
                    >
                      {Object.values(FilingStatusEnum).map((option) => (
                        <MenuItem key={option.name} value={option.name}>
                          {option.readable}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      select
                      label="Income period"
                      value={timePeriod}
                      onChange={(e) => setTimePeriod(e.target.value)}
                      fullWidth
                      helperText={
                        !rules.notRequired &&
                        `Payment due ${formatLongDate(rules.dueDates[timePeriod])}`
                      }
                    >
                      {Object.values(TimePeriodEnum).map((option) => (
                        <MenuItem key={option.name} value={option.name}>
                          {option.readable}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  {hasAgeRules && (
                    <Grid size={{ xs: 12 }}>
                      {isJoint ? (
                        <TextField
                          select
                          label="Age 65 or older"
                          value={over65}
                          onChange={(e) => setOver65(e.target.value)}
                          fullWidth
                          helperText="By the end of the year"
                        >
                          <MenuItem value={0}>Neither of you</MenuItem>
                          <MenuItem value={1}>One of you</MenuItem>
                          <MenuItem value={2}>Both of you</MenuItem>
                        </TextField>
                      ) : (
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={over65 > 0}
                              onChange={(e) =>
                                setOver65(e.target.checked ? 1 : 0)
                              }
                            />
                          }
                          label="I'm 65 or older by the end of the year"
                        />
                      )}
                    </Grid>
                  )}
                  {hasCities && (
                    <Grid size={{ xs: 12 }}>
                      <CityTaxField
                        {...cityFieldProps}
                        variant="outlined"
                        size="medium"
                      />
                    </Grid>
                  )}
                </Grid>
                <AwaitingFiguresNote
                  states={[jurisdiction]}
                  taxYear={taxYear}
                  sx={{ mt: 2 }}
                />
              </InputSection>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <InputSection
                title={`Income and deductions, ${period.readable}`}
                icon={<IncomeIcon />}
              >
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <NumberField
                      {...AMOUNT_PROPS}
                      label="Self-employment profit"
                      value={selfEmploymentIncome}
                      onValueChange={setSelfEmploymentIncome}
                      min={0}
                      helperText="After business expenses"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <NumberField
                      {...AMOUNT_PROPS}
                      label="Wages"
                      value={wages}
                      onValueChange={setWages}
                      min={0}
                      helperText="Before taxes are withheld"
                    />
                  </Grid>
                  {showsSameEarner && (
                    <Grid size={{ xs: 12 }}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={sameEarner}
                            onChange={(e) => setSameEarner(e.target.checked)}
                          />
                        }
                        label="The same spouse earned the wages and the self-employment profit"
                      />
                    </Grid>
                  )}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <NumberField
                      {...AMOUNT_PROPS}
                      label="Interest, dividends and rent"
                      value={investmentIncome}
                      onValueChange={setInvestmentIncome}
                      min={0}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <NumberField
                      {...AMOUNT_PROPS}
                      label="Other income"
                      value={otherIncome}
                      onValueChange={setOtherIncome}
                      min={0}
                      helperText="Such as pensions and IRA withdrawals"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <NumberField
                      {...AMOUNT_PROPS}
                      label="Short-term capital gains"
                      value={shortTermCapitalGains}
                      onValueChange={setShortTermCapitalGains}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <NumberField
                      {...AMOUNT_PROPS}
                      label="Long-term capital gains"
                      value={longTermCapitalGains}
                      onValueChange={setLongTermCapitalGains}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      select
                      label="Deduction type"
                      value={deductionType}
                      onChange={(e) => setDeductionType(e.target.value)}
                      fullWidth
                    >
                      {Object.values(DeductionTypeEnum).map((option) => (
                        <MenuItem key={option.name} value={option.name}>
                          {option.readable}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  {deductionType === DeductionTypeEnum.ITEMIZED.name && (
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <NumberField
                        label="Itemized deductions"
                        value={itemizedDeductions}
                        onValueChange={setItemizedDeductions}
                        min={0}
                        fullWidth
                        inputProps={{ step: 1000 }}
                      />
                    </Grid>
                  )}
                  {!isLastPeriod && (
                    <Grid size={{ xs: 12 }}>
                      <NumberField
                        {...AMOUNT_PROPS}
                        label="Expected income for the full year (optional)"
                        value={expectedIncome}
                        onValueChange={setExpectedIncome}
                        min={0}
                        allowEmpty
                        helperText="Fill this in if your income is uneven, such as after a one-time gain. Count everything, including gains so far. Assumes no more gains this year."
                      />
                    </Grid>
                  )}
                </Grid>
              </InputSection>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <InputSection
                title="Credits and payments"
                icon={<AdjustmentsIcon />}
              >
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <NumberField
                      label="Tax credits for the full year"
                      value={taxCreditsAnnual}
                      onValueChange={setTaxCreditsAnnual}
                      min={0}
                      fullWidth
                      inputProps={{ step: 1000 }}
                      helperText="Leave out refundable credits, which can also cover other taxes"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <NumberField
                      {...AMOUNT_PROPS}
                      label="Already paid this year"
                      value={withholding}
                      onValueChange={setWithholding}
                      min={0}
                      helperText={`${place} income tax withheld plus any earlier estimated payments`}
                    />
                  </Grid>
                </Grid>
              </InputSection>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <InputSection
                title="Prior-year safe harbor"
                icon={<PriorYearIcon />}
              >
                <FormControlLabel
                  sx={{ mb: includePriorYearCalculation ? 2 : 0 }}
                  control={
                    <Checkbox
                      checked={includePriorYearCalculation}
                      onChange={(e) =>
                        setIncludePriorYearCalculation(e.target.checked)
                      }
                    />
                  }
                  label="Compare with last year's tax"
                />
                {includePriorYearCalculation && (
                  <Grid container spacing={2}>
                    {rules.highIncome && (
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <NumberField
                          {...AMOUNT_PROPS}
                          label="Last year's AGI"
                          value={priorYearAgi}
                          onValueChange={setPriorYearAgi}
                          min={0}
                          allowEmpty
                          helperText="Adjusted gross income"
                        />
                      </Grid>
                    )}
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <NumberField
                        {...AMOUNT_PROPS}
                        label="Last year's total tax"
                        value={priorYearTax}
                        onValueChange={setPriorYearTax}
                        min={0}
                        allowEmpty
                        helperText={`From your ${taxYear - 1} ${isFederal ? "federal" : place} return, not the balance you paid`}
                      />
                    </Grid>
                  </Grid>
                )}
              </InputSection>
            </Grid>
          </Grid>
          <PaymentBar
            results={results}
            onShowDetails={() =>
              summaryRef.current?.scrollIntoView({ behavior: "smooth" })
            }
          />
        </Grid>
        <Grid
          size={{ xs: 12, md: 5 }}
          ref={summaryRef}
          sx={{ scrollMarginTop: STICKY_TOP }}
        >
          <PaymentSummary
            results={results}
            jurisdiction={jurisdiction}
            timePeriod={timePeriod}
            includePriorYearCalculation={includePriorYearCalculation}
          />
        </Grid>
      </Grid>
    </Box>
  );
};
