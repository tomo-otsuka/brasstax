import React from "react";
import { NumberField } from "../common/NumberField";
import { Box, Typography, Divider, Paper } from "@mui/material";
import {
  Settings as SettingsIcon,
  History as PriorYearIcon,
  Calculate as CalculateIcon,
} from "@mui/icons-material";
import { JurisdictionEnum } from "../../constants";
import { formatCurrency } from "../../utils/formatters";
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
        color: active ? "primary.main" : color,
        fontFamily: "'JetBrains Mono', monospace", // Use mono for numbers if available, else standard
      }}
    >
      {isCurrency
        ? `$${Number(value).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`
        : value}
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

export function PaymentSummary({
  results,
  jurisdiction,
  includePriorYearCalculation,
  withholding,
  setWithholding,
}) {
  const {
    annualizedIncome,
    taxBreakdown,
    deduction,
    obligationBasedOnAnnualizedIncome,
    obligationBasedOnPriorYear,
    caSafeHarborThreshold,
    caPriorYearDisallowed,
    annualizedObligation,
    obligationDuringTimePeriod,
    taxesOwed,
    annualizedEffectiveTaxRate,
  } = results;

  return (
    <Box sx={{ position: "sticky", top: "1rem" }}>
      <ResultCard
        title="Your payment"
        icon={<CalculateIcon />}
        value={Math.max(0, taxesOwed)}
        label={
          taxesOwed < 0
            ? `Nothing due: you've paid ${formatCurrency(-taxesOwed)} more than required so far`
            : "Estimated payment due"
        }
      >
        <Box sx={{ mt: 2.5 }}>
          <NumberField
            label="Already paid this year"
            value={withholding}
            onValueChange={setWithholding}
            min={0}
            fullWidth
            size="small"
            variant="outlined"
            inputProps={{ step: 1000 }}
            helperText="Withholding plus any earlier estimated payments"
          />
        </Box>

        <Box sx={{ mt: 3 }}>
          <SectionHeader
            icon={<PriorYearIcon />}
            title="How much you need to pay"
          />
          <Paper
            variant="outlined"
            sx={{
              p: 2,
              background: "rgba(255, 255, 255, 0.02)",
              borderRadius: 1,
            }}
          >
            <ResultRow
              label="90% of this year's tax"
              value={obligationBasedOnAnnualizedIncome}
              active={
                annualizedObligation === obligationBasedOnAnnualizedIncome
              }
            />
            {includePriorYearCalculation && (
              <ResultRow
                label={
                  caPriorYearDisallowed
                    ? "Prior-year safe harbor (not available)"
                    : "Prior-year safe harbor"
                }
                value={obligationBasedOnPriorYear}
                active={
                  !caPriorYearDisallowed &&
                  annualizedObligation === obligationBasedOnPriorYear
                }
              />
            )}
            {includePriorYearCalculation && caPriorYearDisallowed && (
              <Typography
                variant="caption"
                color="warning.light"
                sx={{ display: "block", mt: 0.5 }}
              >
                California doesn't allow the prior-year safe harbor when this
                year's AGI is ${caSafeHarborThreshold.toLocaleString()} or more.
              </Typography>
            )}
            <Divider sx={{ my: 1.5, opacity: 0.1 }} />
            <ResultRow
              label="Required for the year"
              value={annualizedObligation}
              bold
            />
            <ResultRow
              label={"Required so far this year"}
              value={obligationDuringTimePeriod}
              bold
              color="primary.main"
            />
          </Paper>
        </Box>

        <Box sx={{ mt: 3 }}>
          <SectionHeader icon={<SettingsIcon />} title="Full-year projection" />
          <Paper
            variant="outlined"
            sx={{
              p: 2,
              background: "rgba(255, 255, 255, 0.02)",
              borderRadius: 1,
            }}
          >
            <ResultRow label="Income" value={annualizedIncome} />
            <ResultRow label="Deductions" value={deduction} />
            <ResultRow label="Total tax" value={taxBreakdown["Total Tax"]} />
            <ResultRow
              label="Average tax rate"
              value={`${(annualizedEffectiveTaxRate * 100).toFixed(2)}%`}
              isCurrency={false}
            />
          </Paper>
        </Box>

        {jurisdiction === JurisdictionEnum.FEDERAL.name && (
          <Box sx={{ mt: 3 }}>
            <SectionHeader
              icon={<SettingsIcon />}
              title="Federal tax by type"
            />
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                background: "rgba(255, 255, 255, 0.02)",
                borderRadius: 1,
              }}
            >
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
