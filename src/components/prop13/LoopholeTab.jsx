import React from "react";
import {
  Box,
  Grid,
  Typography,
  Switch,
  Tooltip as MuiTooltip,
} from "@mui/material";
import {
  Store,
  HelpOutline,
  Calculate,
  PieChart as PieChartIcon,
  MonetizationOn,
} from "@mui/icons-material";
import { LOOP_HOLE_REVENUE_IMPACT } from "../../utils/prop13";
import { formatCurrency } from "../../utils/formatters";
import { InputSection } from "../common/InputSection";
import { ResultCard } from "../common/ResultCard";
import { PERSONAS } from "./personas";
import { useProp13Results } from "./useProp13Results";

export const LoopholeTab = ({ loopholeClosed, handleLoopholeToggle }) => {
  const p1 = PERSONAS.recentCommercialBuyer;
  const p2 = PERSONAS.corporateEntityOwner;

  const r1 = useProp13Results(
    p1.purchasePrice,
    p1.purchaseYear,
    p1.currentValue,
    false,
  );
  const r2 = useProp13Results(
    p2.purchasePrice,
    p2.purchaseYear,
    p2.currentValue,
    loopholeClosed,
  );

  const r1Tax = r1.annualTax;
  const r2Tax = r2.loopholeAnnualTax.annualTax;
  const r1Rate = p1.currentValue > 0 ? r1Tax / p1.currentValue : 0;
  const r2Rate = p2.currentValue > 0 ? r2Tax / p2.currentValue : 0;

  const ratio = r2Rate > 0 ? r1Rate / r2Rate : 0;

  return (
    <Box sx={{ animation: "fadeInUp 0.8s ease-out" }}>
      <InputSection
        title="How commercial property avoids reassessment"
        icon={<Store />}
      >
        <Typography variant="body2" sx={{ lineHeight: 1.8, mb: 2 }}>
          Commercial property often belongs to a corporation or partnership.
          When that company's owners change, the property itself stays in the
          company's name, so it can change hands in practice without being
          reassessed.
        </Typography>
        <Typography variant="body2" sx={{ lineHeight: 1.8, mb: 2 }}>
          <strong>The key rule:</strong> a reassessment is triggered only when
          one person or company gets more than 50% control. If the new owners
          each hold 50% or less, the low assessed value stays.
        </Typography>
        <Typography variant="body2" sx={{ lineHeight: 1.8 }}>
          So a building bought for $2M in the early 1980s and worth $10M today
          can keep its low assessed value, rising at most 2% a year, even if the
          business behind it is sold again and again.
        </Typography>
      </InputSection>

      <InputSection title="Compare two owners" icon={<Calculate />}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <ResultCard
              title={p1.name}
              value={r1Tax}
              icon={p1.icon}
              label={p1.description}
              subtitle={`Assessed value:  ${formatCurrency(Math.round(r1.assessedValue))}`}
              resultColor="#ef4444"
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <ResultCard
              title={p2.name}
              value={r2Tax}
              icon={p2.icon}
              label={p2.description}
              subtitle={`Assessed value:  ${formatCurrency(Math.round(r2.loopholeAnnualTax.assessedValue))}`}
              resultColor="#10b981"
            />
          </Grid>
        </Grid>

        <Box
          sx={{
            mt: 4,
            display: "flex",
            alignItems: "center",
            gap: 2,
            p: 2,
            backgroundColor: "rgba(139, 92, 246, 0.05)",
            borderRadius: 2,
            border: "1px solid rgba(139, 92, 246, 0.2)",
          }}
        >
          <Typography variant="body2" sx={{ flex: 1, fontWeight: 600 }}>
            Loophole for the corporate owner
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="body2" color="text.secondary">
              {loopholeClosed ? "Closed" : "Open"}
            </Typography>
            <Switch
              inputProps={{ "aria-label": "Loophole open" }}
              checked={!loopholeClosed}
              onChange={handleLoopholeToggle}
              sx={{
                "& .MuiSwitch-thumb": { backgroundColor: "#8b5cf6" },
                "& .MuiSwitch-track": {
                  backgroundColor: "rgba(139, 92, 246, 0.3)",
                },
              }}
            />
            <MuiTooltip
              title="Closing the loophole reassesses the property at market value"
              placement="top"
            >
              <HelpOutline sx={{ color: "text.secondary" }} />
            </MuiTooltip>
          </Box>
        </Box>

        <Box sx={{ mt: 3 }}>
          <Typography variant="body2" color="text.secondary">
            <strong>What it means:</strong>{" "}
            {loopholeClosed
              ? `With the loophole closed, the corporate owner is reassessed at market value and pays ${(r2Rate * 100).toFixed(2)}% of it in tax, the same as the recent buyer.`
              : `For each dollar of market value, the recent buyer pays ${ratio.toFixed(1)}x as much tax as the corporate owner (${(r1Rate * 100).toFixed(2)}% vs ${(r2Rate * 100).toFixed(2)}%), because the corporate owner's property was never reassessed.`}
          </Typography>
        </Box>
      </InputSection>

      <InputSection title="What closing it would raise" icon={<PieChartIcon />}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <ResultCard
              title="Extra tax collected"
              value={LOOP_HOLE_REVENUE_IMPACT}
              icon={<MonetizationOn />}
              label="Up to this much a year, statewide"
              resultColor="#8b5cf6"
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Box sx={{ p: 2 }}>
              <Typography variant="body2" sx={{ lineHeight: 1.8, mb: 2 }}>
                The California Board of Equalization estimated that closing the
                loophole would raise up to <strong>$269 million a year</strong>.
              </Typography>
              <Typography variant="body2" sx={{ lineHeight: 1.8 }}>
                Attempts to close it in 2014, 2015, 2018 and 2020 all failed.
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </InputSection>
    </Box>
  );
};
