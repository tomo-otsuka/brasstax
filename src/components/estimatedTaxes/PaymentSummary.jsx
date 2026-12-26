import React from "react";
import { Box, Typography, Divider, Paper } from "@mui/material";
import {
  Settings as SettingsIcon,
  History as PriorYearIcon,
  Calculate as CalculateIcon,
} from "@mui/icons-material";
import {
  JurisdictionEnum,
  JurisdictionNameToEnum,
  TimePeriodEnum,
} from "../../constants";
import { STICKY_TOP } from "../../constants/layout";
import { formatCurrency, formatLongDate } from "../../utils/formatters";
import { taxLabel } from "../../utils/taxLabel";
import { ResultCard } from "../common/ResultCard";

const SectionHeader = ({ icon, title }) => (
  <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1, px: 0.5 }}>
    {React.cloneElement(icon, { sx: { fontSize: 18, color: "primary.main" } })}
    <Typography
      variant="overline"
      sx={{ fontWeight: 700, letterSpacing: 1.2, color: "text.secondary" }}
    >
      {title}
    </Typography>
  </Box>
);

const ResultRow = ({
  label,
  value,
  bold = false,
  color = "text.primary",
  active = false,
  isCurrency = true,
}) => (
  <Box
    sx={{
      display: "flex",
      justifyContent: "space-between",
      columnGap: 2,
      alignItems: "center",
      py: 0.75,
      opacity: active || bold ? 1 : 0.8,
      position: "relative",
    }}
  >
    <Typography
      variant="body2"
      sx={{
        fontWeight: bold ? 700 : 400,
        color: bold ? "text.primary" : "text.secondary",
      }}
    >
      {label}
    </Typography>
    <Typography
      variant="body2"
      sx={{
        fontWeight: bold || active ? 800 : 600,
        whiteSpace: "nowrap",
        color: active ? "primary.main" : color,
        fontFamily: "'JetBrains Mono', monospace", // Use mono for numbers if available, else standard
      }}
    >
      {isCurrency ? formatCurrency(value) : value}
    </Typography>
    {active && (
      <Box
        sx={{
          position: "absolute",
          left: -12,
          width: 3,
          height: "60%",
          bgcolor: "primary.main",
          borderRadius: 1,
        }}
      />
    )}
  </Box>
);

const PANEL_SX = {
  p: 2,
  background: "rgba(255, 255, 255, 0.02)",
  borderRadius: 1,
};

const Note = ({ children, color = "text.secondary" }) => (
  <Typography
    variant="caption"
    color={color}
    sx={{ display: "block", mt: 1, lineHeight: 1.5 }}
  >
    {children}
  </Typography>
);

const percent = (share) => `${Math.round(share * 100)}%`;

/** Why nothing has to be paid during the year. */
function describeNotRequired({ notRequired, minOwed, rules }, place) {
  switch (notRequired) {
    case "noTax":
      return `${place} has no state income tax, so there's nothing to pay.`;
    case "gainsOnly":
      return `${place} only taxes large long-term capital gains. It doesn't require payments during the year, and the tax is due when you file.`;
    case "voluntary":
      return `${place} doesn't require payments during the year. The tax is due when you file.`;
    case "lowIncome":
      return `${place} only requires payments if your gross income is over ${formatCurrency(rules.requiredOverIncome.single)}, or ${formatCurrency(rules.requiredOverIncome.joint)} on a joint return.`;
    case "smallBalance":
      return `Your ${place === JurisdictionEnum.FEDERAL.readable ? "federal" : place} tax for the year is under ${formatCurrency(minOwed)}, so there's usually no penalty for waiting until you file.`;
    default:
      return null;
  }
}

/** One line about the payment, for the big number and the phone bar. */
export function describePayment({ notRequired, taxesOwed, dueDate }) {
  if (notRequired) return "Nothing due during the year";
  if (Math.round(taxesOwed) < 0) {
    return `Nothing due: you've paid ${formatCurrency(-taxesOwed)} more than required so far`;
  }
  return `Estimated payment due ${formatLongDate(dueDate)}`;
}

export function PaymentSummary({
  results,
  jurisdiction,
  timePeriod,
  includePriorYearCalculation,
}) {
  const {
    rules,
    minOwed,
    notRequired,
    basis,
    fullYear,
    usesExpectedIncome,
    annualizedRequirement,
    expectedRequirement,
    priorYearRequirement,
    priorYearLimit,
    isPriorYearDisallowed,
    isPriorYearComplete,
    requiredForYear,
    requiredSoFar,
    taxesOwed,
    averageTaxRate,
  } = results;
  const { taxBreakdown } = fullYear;
  const { readable: place } = JurisdictionNameToEnum[jurisdiction];
  const isFederal = jurisdiction === JurisdictionEnum.FEDERAL.name;
  const thisYear = `${percent(rules.currentYearShare)} of this year's tax`;
  const hasTax = notRequired !== "noTax";

  return (
    <Box sx={{ position: "sticky", top: STICKY_TOP }}>
      <ResultCard
        title="Your payment"
        icon={<CalculateIcon />}
        value={Math.max(0, taxesOwed)}
        label={describePayment(results)}
      >
        {notRequired && (
          <Typography variant="body2" textAlign="center" sx={{ mt: 2 }}>
            {describeNotRequired(results, place)}
          </Typography>
        )}

        {!notRequired && (
          <Box sx={{ mt: 3 }}>
            <SectionHeader
              icon={<PriorYearIcon />}
              title="How much you need to pay"
            />
            <Paper variant="outlined" sx={PANEL_SX}>
              <ResultRow
                label={
                  usesExpectedIncome
                    ? `${thisYear}, projected from income so far`
                    : thisYear
                }
                value={annualizedRequirement}
                active={basis === "annualized"}
              />
              {usesExpectedIncome && (
                <ResultRow
                  label={`${thisYear}, on the income you expect`}
                  value={expectedRequirement}
                  active={basis === "expected"}
                />
              )}
              {includePriorYearCalculation && isPriorYearComplete && (
                <ResultRow
                  label={
                    isPriorYearDisallowed
                      ? "Prior-year safe harbor (not available)"
                      : "Prior-year safe harbor"
                  }
                  value={priorYearRequirement}
                  active={basis === "priorYear"}
                />
              )}
              {includePriorYearCalculation && !isPriorYearComplete && (
                <Note color="warning.light">
                  {rules.highIncome
                    ? "Enter last year's AGI and total tax to compare them."
                    : "Enter last year's total tax to compare it."}
                </Note>
              )}
              {includePriorYearCalculation && isPriorYearDisallowed && (
                <Note color="warning.light">
                  California doesn't allow the prior-year safe harbor when this
                  year's AGI is {formatCurrency(priorYearLimit)} or more.
                </Note>
              )}
              <Divider sx={{ my: 1.5, opacity: 0.1 }} />
              <ResultRow
                label="Required for the year"
                value={requiredForYear}
                bold
              />
              <ResultRow
                label="Required so far this year"
                value={requiredSoFar}
                bold
                color="primary.main"
              />
            </Paper>
            {jurisdiction === JurisdictionEnum.CALIFORNIA.name &&
              timePeriod === TimePeriodEnum.THIRD.name && (
                <Note>
                  California has no regular September payment. Any amount here
                  is what's left of the 70% due by June.
                </Note>
              )}
            {minOwed && (
              <Note>
                There's usually no penalty if you'll owe less than{" "}
                {formatCurrency(minOwed)} for the year after withholding.
              </Note>
            )}
          </Box>
        )}

        {hasTax && (
          <Box sx={{ mt: 3 }}>
            <SectionHeader
              icon={<SettingsIcon />}
              title="Full-year projection"
            />
            <Paper variant="outlined" sx={PANEL_SX}>
              <ResultRow label="Income" value={fullYear.income} />
              {fullYear.halfDeduction > 0 && (
                <ResultRow
                  label="Half of self-employment tax"
                  value={-fullYear.halfDeduction}
                />
              )}
              <ResultRow
                label={isFederal ? "Deductions" : "State deductions"}
                value={-fullYear.deduction || 0}
              />
              {fullYear.qbiDeduction > 0 && (
                <ResultRow
                  label="Business income deduction"
                  value={-fullYear.qbiDeduction}
                />
              )}
              {fullYear.localTax && (
                <>
                  <ResultRow
                    label={`${place} tax`}
                    value={taxBreakdown["Total Tax"] - fullYear.localTax.amount}
                  />
                  <ResultRow
                    label={taxLabel(fullYear.localTax.label)}
                    value={fullYear.localTax.amount}
                  />
                </>
              )}
              <ResultRow label="Total tax" value={taxBreakdown["Total Tax"]} />
              <ResultRow
                label="Average tax rate"
                value={`${(averageTaxRate * 100).toFixed(2)}%`}
                isCurrency={false}
              />
            </Paper>
            {!isFederal && !fullYear.localTax && (
              <Note>County and city income tax isn't included.</Note>
            )}
          </Box>
        )}

        {isFederal && (
          <Box sx={{ mt: 3 }}>
            <SectionHeader
              icon={<SettingsIcon />}
              title="Federal tax by type"
            />
            <Paper variant="outlined" sx={PANEL_SX}>
              {Object.entries(taxBreakdown)
                .filter(([key]) => key !== "Total Tax")
                .map(([key, value]) => (
                  <ResultRow key={key} label={taxLabel(key)} value={value} />
                ))}
            </Paper>
          </Box>
        )}
      </ResultCard>
    </Box>
  );
}
