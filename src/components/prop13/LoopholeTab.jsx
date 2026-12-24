import React from "react";
import {
  Box,
  Grid,
  Link,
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
          <strong>The key rule:</strong> when a company is sold, its property is
          generally reassessed only if one person or company gets more than 50%
          control. If the new owners each hold 50% or less, the low assessed
          value can stay.
        </Typography>
        <Typography variant="body2" sx={{ lineHeight: 1.8 }}>
          So a building bought for $2M in the early 1980s and worth $10M today
          can keep its low assessed value, rising at most 2% a year, even after
          the company that owns it is sold.
        </Typography>
      </InputSection>

      <InputSection title="Compare two owners" icon={<Calculate />}>
        <Typography variant="body2" sx={{ lineHeight: 1.8, mb: 3 }}>
          Two buildings, each worth {formatCurrency(p1.currentValue)} today. The
          corporate owner's company was recently sold to a group of buyers who
          each hold 50% or less.
        </Typography>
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
              label={
                loopholeClosed
                  ? "Reassessed when the company was sold"
                  : "Bought 45 years ago, not reassessed when the company was sold"
              }
              subtitle={`Assessed value:  ${formatCurrency(Math.round(r2.loopholeAnnualTax.assessedValue))}`}
              resultColor={loopholeClosed ? "#ef4444" : "#10b981"}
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
              title="With the loophole closed, selling the company reassesses its property at market value"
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
              : `For each dollar of market value, the recent buyer pays ${ratio.toFixed(1)}x as much tax as the corporate owner (${(r1Rate * 100).toFixed(2)}% vs ${(r2Rate * 100).toFixed(2)}%), because the corporate owner's property wasn't reassessed when the company was sold.`}
          </Typography>
        </Box>
      </InputSection>

      <InputSection title="What closing it would raise" icon={<PieChartIcon />}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <ResultCard
              title="Extra tax collected"
              value="269M"
              icon={<MonetizationOn />}
              label="A year, statewide (2018 estimate)"
              resultColor="#8b5cf6"
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Box sx={{ p: 2 }}>
              <Typography variant="body2" sx={{ lineHeight: 1.8, mb: 2 }}>
                The California Board of Equalization estimated that a 2018 bill,
                SB 1237, could raise <strong>$269 million a year</strong>. It
                would have reassessed a property when 90% or more of the company
                that owns it was sold in one planned deal, even if no single
                buyer took control. That bill and similar ones in 2014 and 2015
                all failed.
              </Typography>
              <Typography variant="body2" sx={{ lineHeight: 1.8 }}>
                <strong>Prop 15</strong>, on the 2020 ballot, went much further.
                It would have taxed most commercial property at market value,
                sold or not, raising an estimated{" "}
                <Link
                  href="https://www.lao.ca.gov/BallotAnalysis/Proposition?number=15&year=2020"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  $6.5 billion to $11.5 billion a year
                </Link>
                . Voters rejected it.
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </InputSection>
    </Box>
  );
};
