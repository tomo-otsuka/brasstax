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
      "Estimate your quarterly tax payments to the IRS using the annualized income method and check safe harbor rules.",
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
            Estimate your quarterly tax payments to the IRS. This is especially
            useful if you're self-employed or have income that isn't subject to
            withholding.
          </Typography>
          <Typography variant="h6" gutterBottom>
            How It Works
          </Typography>
          <Typography sx={{ mb: 2 }}>
            We use the <strong>annualized income method</strong>: your income
            for the selected period is projected to a full year, and your
            required quarterly payment is calculated from that annual estimate.
            <br />
            <br />
            <a
              href="https://www.irs.gov/publications/p505"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "inherit" }}
            >
              Source: IRS Publication 505 (Annualized Income Installment Method)
            </a>
          </Typography>
          <Typography variant="h6" gutterBottom>
            Safe Harbor Rule
          </Typography>
          <Typography sx={{ mb: 2 }}>
            Per IRS guidelines, penalty avoidance typically requires paying 90%
            of your current year's tax. Alternatively providing a{" "}
            <strong>safe harbor</strong>: paying 100% of last year's tax (110%
            if your AGI exceeded $150k) also keeps you penalty-free. Enable
            "Prior Year Safe Harbor" below to compare.
          </Typography>
        </AccordionDetails>
      </Accordion>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12 }}>
              <InputSection title="General" icon={<SettingsIcon />}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      select
                      label="Jurisdiction"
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
                      label="Filing Status"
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
                      label="Time Period"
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
              <InputSection title="Income & Deductions" icon={<IncomeIcon />}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <NumberField
                      label="Ordinary Income"
                      value={ordinaryIncome}
                      onValueChange={setOrdinaryIncome}
                      min={0}
                      fullWidth
                      inputProps={{ step: 1000 }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <NumberField
                      label="Short Term Capital Gains"
                      value={shortTermCapitalGains}
                      onValueChange={setShortTermCapitalGains}
                      fullWidth
                      inputProps={{ step: 1000 }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <NumberField
                      label="Long Term Capital Gains"
                      value={longTermCapitalGains}
                      onValueChange={setLongTermCapitalGains}
                      fullWidth
                      inputProps={{ step: 1000 }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      select
                      label="Deduction Type"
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
                        label="Itemized Deductions"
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
              <InputSection
                title="Annual Adjustments"
                icon={<AdjustmentsIcon />}
              >
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <NumberField
                      label="Tax Credits (Annual)"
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
                title="Prior Year Safe Harbor"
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
                  label="Enable calculation based on prior year tax"
                />
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <NumberField
                      label="Prior Year AGI"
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
                      label="Prior Year Tax"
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
            timePeriod={timePeriod}
            includePriorYearCalculation={includePriorYearCalculation}
            withholding={withholding}
            setWithholding={setWithholding}
          />
        </Grid>
      </Grid>
    </Box>
  );
};
