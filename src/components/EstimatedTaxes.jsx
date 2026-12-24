import React, { useMemo } from "react";
import { NumberField } from "./common/NumberField";
import {
  FilingStatusEnum,
  DeductionTypeEnum,
  JurisdictionEnum,
  TimePeriodEnum,
  JURISDICTION_VALUES,
  FILING_STATUS_VALUES,
  DEDUCTION_TYPE_VALUES,
} from "../constants";
import { calculateEstimatedTaxes } from "../utils/estimatedTaxes";
import {
  useUrlState,
  numberParam,
  integerParam,
  enumParam,
  booleanParam,
} from "./common/useUrlState";
import { usePageMeta } from "./common/usePageMeta";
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
import { TaxYearBadge } from "./common/TaxYearBadge";
import { ShareButton } from "./common/ShareButton";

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

  const url = { searchParams, setSearchParams };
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
    integerParam(TimePeriodEnum.FIRST.name, { min: 0, max: 3 }),
  );
  const [ordinaryIncome, setOrdinaryIncome] = useUrlState(
    url,
    "ordinaryIncome",
    numberParam(0, { min: 0 }),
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
    numberParam(0, { min: 0 }),
  );
  const [priorYearTax, setPriorYearTax] = useUrlState(
    url,
    "priorYearTax",
    numberParam(0, { min: 0 }),
  );
  const [withholding, setWithholding] = useUrlState(
    url,
    "withholding",
    numberParam(0, { min: 0 }),
  );

  const results = useMemo(
    () =>
      calculateEstimatedTaxes({
        jurisdiction,
        filingStatus,
        timePeriod,
        ordinaryIncome,
        shortTermCapitalGains,
        longTermCapitalGains,
        deductionType,
        itemizedDeductions,
        taxCreditsAnnual,
        includePriorYearCalculation,
        priorYearAgi,
        priorYearTax,
        withholding,
      }),
    [
      jurisdiction,
      filingStatus,
      timePeriod,
      ordinaryIncome,
      shortTermCapitalGains,
      longTermCapitalGains,
      deductionType,
      itemizedDeductions,
      taxCreditsAnnual,
      includePriorYearCalculation,
      priorYearAgi,
      priorYearTax,
      withholding,
    ],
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
              Estimated Taxes
            </Typography>
            <TaxYearBadge />
          </Box>
          <Typography variant="body2" color="text.secondary">
            Estimate how much to pay the IRS or your state during the year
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
            If you're self-employed or have other income with no tax withheld,
            you usually have to pay tax during the year instead of all at once
            when you file. This tool estimates how much is due by the end of
            each payment period.
          </Typography>
          <Typography variant="h6" gutterBottom>
            How the payment is estimated
          </Typography>
          <Typography sx={{ mb: 2 }}>
            It uses the <strong>annualized income method</strong>: your income
            so far is projected to a full year, the tax is worked out on that
            projection, and the payment is the share of that tax due by the end
            of the period you pick.
            <br />
            <br />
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
            You generally avoid a penalty by paying at least 90% of this year's
            tax. Paying 100% of last year's tax also works, or 110% if last
            year's adjusted gross income (AGI) was over $150,000 ($75,000 if
            married filing separately). This is called the{" "}
            <strong>prior-year safe harbor</strong>. Turn it on below and the
            tool uses whichever amount is lower.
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
                    >
                      {Object.values(TimePeriodEnum).map((option) => (
                        <MenuItem key={option.name} value={option.name}>
                          {option.readable}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                </Grid>
              </InputSection>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <InputSection
                title="Income and deductions this period"
                icon={<IncomeIcon />}
              >
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <NumberField
                      label="Ordinary income"
                      value={ordinaryIncome}
                      onValueChange={setOrdinaryIncome}
                      min={0}
                      fullWidth
                      inputProps={{ step: 1000 }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <NumberField
                      label="Short-term capital gains"
                      value={shortTermCapitalGains}
                      onValueChange={setShortTermCapitalGains}
                      fullWidth
                      inputProps={{ step: 1000 }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <NumberField
                      label="Long-term capital gains"
                      value={longTermCapitalGains}
                      onValueChange={setLongTermCapitalGains}
                      fullWidth
                      inputProps={{ step: 1000 }}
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
                </Grid>
              </InputSection>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <InputSection title="Tax credits" icon={<AdjustmentsIcon />}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <NumberField
                      label="Tax credits for the full year"
                      value={taxCreditsAnnual}
                      onValueChange={setTaxCreditsAnnual}
                      min={0}
                      fullWidth
                      inputProps={{ step: 1000 }}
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
                  sx={{ mb: 2 }}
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
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <NumberField
                      label="Last year's AGI"
                      value={priorYearAgi}
                      onValueChange={setPriorYearAgi}
                      min={0}
                      disabled={!includePriorYearCalculation}
                      fullWidth
                      inputProps={{ step: 1000 }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <NumberField
                      label="Last year's total tax"
                      value={priorYearTax}
                      onValueChange={setPriorYearTax}
                      min={0}
                      disabled={!includePriorYearCalculation}
                      fullWidth
                      inputProps={{ step: 1000 }}
                    />
                  </Grid>
                </Grid>
              </InputSection>
            </Grid>
          </Grid>
        </Grid>
        <Grid size={{ xs: 12, md: 5 }}>
          <PaymentSummary
            results={results}
            jurisdiction={jurisdiction}
            includePriorYearCalculation={includePriorYearCalculation}
            withholding={withholding}
            setWithholding={setWithholding}
          />
        </Grid>
      </Grid>
    </Box>
  );
};
