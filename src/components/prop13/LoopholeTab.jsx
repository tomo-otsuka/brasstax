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
        title="The Commercial Property Transfer Loophole"
        icon={<Store />}
      >
        <Typography variant="body2" sx={{ lineHeight: 1.8, mb: 2 }}>
          A second layer of asymmetry exists for commercial real estate. Under
          current law, if a corporation or partnership owns commercial property,
          the property can stay deeded to the entity even when ownership changes
          hands -- effectively transferring control without triggering
          reassessment.
        </Typography>
        <Typography variant="body2" sx={{ lineHeight: 1.8, mb: 2 }}>
          <strong>The key rule:</strong> No single partner may exceed 50%
          control of the entity. As long as ownership is split among partners
          each holding ≤50%, no "change in ownership" is triggered and the low
          assessed value is preserved.
        </Typography>
        <Typography variant="body2" sx={{ lineHeight: 1.8 }}>
          This means a corporate entity can hold a $10M property purchased in
          1980 for $2M assessed value indefinitely -- even as the business
          changes hands repeatedly.
        </Typography>
      </InputSection>

      <InputSection title="Interactive Demonstration" icon={<Calculate />}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <ResultCard
              title={p1.name}
              value={r1Tax}
              icon={p1.icon}
              label={p1.description}
              subtitle={`Assessed Value: ${formatCurrency(Math.round(r1.assessedValue))}`}
              resultColor="#ef4444"
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <ResultCard
              title={p2.name}
              value={r2Tax}
              icon={p2.icon}
              label={p2.description}
              subtitle={`Assessed Value: ${formatCurrency(Math.round(r2.loopholeAnnualTax.assessedValue))}`}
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
            Toggle Loophole Status for Corporate Entity
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="body2" color="text.secondary">
              {loopholeClosed ? "Closed" : "Open"}
            </Typography>
            <Switch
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
              title="Closing the loophole triggers full reassessment"
              placement="top"
            >
              <HelpOutline sx={{ color: "text.secondary" }} />
            </MuiTooltip>
          </Box>
        </Box>

        <Box sx={{ mt: 3 }}>
          <Typography variant="body2" color="text.secondary">
            <strong>Impact:</strong>{" "}
            {loopholeClosed
              ? `With the loophole closed, the Corporate Entity Owner is reassessed to full market value and pays a ${(r2Rate * 100).toFixed(2)}% effective property tax rate—aligned with recent commercial buyers.`
              : `The Recent Commercial Buyer pays ${ratio.toFixed(1)}x the effective property tax rate (${(r1Rate * 100).toFixed(2)}% vs. ${(r2Rate * 100).toFixed(2)}%) of the Corporate Entity Owner per dollar of market value, solely due to the ownership structure loophole.`}
          </Typography>
        </Box>
      </InputSection>

      <InputSection title="Statewide Revenue Impact" icon={<PieChartIcon />}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <ResultCard
              title="Loophole Revenue Impact"
              value={LOOP_HOLE_REVENUE_IMPACT}
              icon={<MonetizationOn />}
              label="Annual revenue if loophole is closed"
              resultColor="#8b5cf6"
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Box sx={{ p: 2 }}>
              <Typography variant="body2" sx={{ lineHeight: 1.8, mb: 2 }}>
                The CA Board of Equalization estimated closing this loophole
                would raise up to <strong>$269 million annually</strong>.
              </Typography>
              <Typography variant="body2" sx={{ lineHeight: 1.8 }}>
                Multiple legislative attempts (2014, 2015, 2018, 2020) to close
                it have failed.
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </InputSection>
    </Box>
  );
};
