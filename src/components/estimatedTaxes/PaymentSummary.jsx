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
  timePeriod,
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
        title="Payment Summary"
        icon={<CalculateIcon />}
        value={Math.max(0, taxesOwed)}
        label={
          taxesOwed < 0
            ? `Nothing due: withholding is ${formatCurrency(-taxesOwed)} more than required so far`
            : "Estimated Payment Due"
        }
      >
        <Box sx={{ mt: 2.5 }}>
          <NumberField
            label="Withholding for Period"
            value={withholding}
            onValueChange={setWithholding}
            min={0}
            fullWidth
            size="small"
            variant="outlined"
            inputProps={{ step: 1000 }}
            helperText="Already paid via W-2 / other"
          />
        </Box>

        <Box sx={{ mt: 3 }}>
          <SectionHeader
            icon={<PriorYearIcon />}
            title="Requirement Breakdown"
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
              label="90% of Current Year"
              value={obligationBasedOnAnnualizedIncome}
              active={
                annualizedObligation === obligationBasedOnAnnualizedIncome
              }
            />
            {includePriorYearCalculation && (
              <ResultRow
                label={
                  caPriorYearDisallowed
                    ? "Prior Year Safe Harbor (N/A)"
                    : "Prior Year Safe Harbor"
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
                CA disallows prior-year safe harbor when AGI is $
                {caSafeHarborThreshold.toLocaleString()}+.
              </Typography>
            )}
            <Divider sx={{ my: 1.5, opacity: 0.1 }} />
            <ResultRow
              label="Annual Required Obligation"
              value={annualizedObligation}
              bold
            />
            <ResultRow
              label={`Due for Phase ${Number(timePeriod) + 1}`}
              value={obligationDuringTimePeriod}
              bold
              color="primary.main"
            />
          </Paper>
        </Box>

        <Box sx={{ mt: 3 }}>
          <SectionHeader icon={<SettingsIcon />} title="Annualized Estimates" />
          <Paper
            variant="outlined"
            sx={{
              p: 2,
              background: "rgba(255, 255, 255, 0.02)",
              borderRadius: 1,
            }}
          >
            <ResultRow label="Projected Income" value={annualizedIncome} />
            <ResultRow label="Projected Deductions" value={deduction} />
            <ResultRow
              label="Projected Total Tax"
              value={taxBreakdown["Total Tax"]}
            />
            <ResultRow
              label="Effective Tax Rate"
              value={`${(annualizedEffectiveTaxRate * 100).toFixed(2)}%`}
              isCurrency={false}
            />
          </Paper>
        </Box>

        {jurisdiction === JurisdictionEnum.FEDERAL.name && (
          <Box sx={{ mt: 3 }}>
            <SectionHeader icon={<SettingsIcon />} title="Federal Tax Detail" />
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
                  <ResultRow key={key} label={key} value={value} />
                ))}
            </Paper>
          </Box>
        )}
      </ResultCard>
    </Box>
  );
}
