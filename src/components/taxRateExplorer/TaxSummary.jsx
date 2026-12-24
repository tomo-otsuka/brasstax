import React, { useState } from "react";
import {
  Box,
  ButtonBase,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { ExpandMore as ExpandMoreIcon } from "@mui/icons-material";
import { formatCurrency } from "../../utils/formatters";
import { taxLabel } from "../../utils/taxLabel";

const KEEP_COLOR = "#3a3f47";

const formatCents = (rate) => `${(rate * 100).toFixed(1)}¢`;

const Swatch = ({ color }) => (
  <Box
    component="span"
    sx={{
      width: 10,
      height: 10,
      borderRadius: "3px",
      bgcolor: color,
      flexShrink: 0,
    }}
  />
);

const nameSx = {
  display: "flex",
  alignItems: "center",
  gap: 1,
  // Tall enough to tap on small screens.
  minHeight: { xs: 44, md: 32 },
  textAlign: "left",
};
const cellSx = {
  border: 0,
  px: 0,
  py: 0.25,
  bgcolor: "transparent",
  fontVariantNumeric: "tabular-nums",
};
const amountSx = { ...cellSx, fontWeight: 600, whiteSpace: "nowrap", pl: 1.5 };
const headSx = {
  ...cellSx,
  color: "text.secondary",
  fontSize: "0.75rem",
  fontWeight: 400,
  letterSpacing: 0,
  textTransform: "none",
  whiteSpace: "nowrap",
};

/** A tax group's row, followed by the taxes in it when opened. */
function GroupRows({ group, rate }) {
  const [isOpen, setIsOpen] = useState(false);
  const { label, color, amount, taxes } = group;
  const canOpen = taxes.length > 1;
  const name = (
    <Box component="span" sx={nameSx}>
      <Swatch color={color} />
      {label}
      {canOpen && (
        <ExpandMoreIcon
          fontSize="small"
          sx={{
            color: "text.secondary",
            transform: isOpen ? "rotate(180deg)" : "none",
            transition: "transform 0.2s",
          }}
        />
      )}
    </Box>
  );

  return (
    <>
      <TableRow>
        <TableCell component="th" scope="row" sx={cellSx}>
          {canOpen ? (
            <ButtonBase
              onClick={() => setIsOpen(!isOpen)}
              aria-expanded={isOpen}
              sx={{ font: "inherit", borderRadius: 1 }}
            >
              {name}
            </ButtonBase>
          ) : (
            name
          )}
        </TableCell>
        <TableCell align="right" sx={amountSx}>
          {formatCurrency(amount)}
        </TableCell>
        <TableCell align="right" sx={amountSx}>
          {formatCents(rate)}
        </TableCell>
      </TableRow>
      {canOpen &&
        taxes.map(([tax, taxAmount]) => (
          <TableRow key={tax} sx={{ display: isOpen ? "table-row" : "none" }}>
            <TableCell
              component="th"
              scope="row"
              sx={{ ...cellSx, py: 0.25, pl: 2.25, color: "text.secondary" }}
            >
              {taxLabel(tax)}
            </TableCell>
            <TableCell
              align="right"
              sx={{ ...amountSx, py: 0.25, color: "text.secondary" }}
            >
              {formatCurrency(taxAmount)}
            </TableCell>
            <TableCell sx={cellSx} />
          </TableRow>
        ))}
    </>
  );
}

/**
 * Total tax, a bar of where the income goes, and what each group of taxes
 * (from `groupTaxes`) takes in total and from the next dollar of `incomeName` (`rates`, already rounded).
 */
export function TaxSummary({
  totalIncome,
  totalTax,
  groups,
  rates,
  incomeName,
}) {
  const rows = groups
    .map((group, i) => ({ group, rate: rates[i] }))
    .filter(({ group, rate }) => group.amount !== 0 || rate !== 0);
  const kept = totalIncome - totalTax;
  const keptRate = 1 - rows.reduce((sum, { rate }) => sum + rate, 0);
  const share = totalIncome > 0 ? totalTax / totalIncome : 0;
  const segments = [
    ...rows.map(({ group }) => [group.id, group.amount, group.color]),
    ["kept", kept, KEEP_COLOR],
  ].filter(([, amount]) => amount > 0);

  return (
    <Box component="section" aria-label="Tax summary">
      <Typography variant="body2" color="text.secondary">
        Tax on {formatCurrency(totalIncome)} of income
      </Typography>
      <Box
        sx={{
          display: "flex",
          alignItems: "baseline",
          flexWrap: "wrap",
          columnGap: 1.5,
          mb: 1.5,
        }}
      >
        <Typography
          component="p"
          sx={{
            fontSize: "2.25rem",
            lineHeight: 1.2,
            fontWeight: 700,
            letterSpacing: "-0.02em",
          }}
        >
          {formatCurrency(totalTax)}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {(share * 100).toFixed(1)}% of income
        </Typography>
      </Box>
      <Box
        aria-hidden
        sx={{
          display: "flex",
          gap: "2px",
          height: 26,
          mb: 1,
          borderRadius: "4px",
          overflow: "hidden",
        }}
      >
        {segments.map(([id, amount, color]) => (
          <Box key={id} sx={{ flex: `${amount} 0 0`, bgcolor: color }} />
        ))}
      </Box>
      <Table
        size="small"
        aria-label="tax breakdown"
        sx={{ "& .MuiTableRow-root": { bgcolor: "transparent !important" } }}
      >
        <TableHead>
          <TableRow>
            <TableCell sx={headSx}>Where it goes</TableCell>
            <TableCell align="right" sx={headSx}>
              Total
            </TableCell>
            <TableCell align="right" sx={headSx}>
              Next $1
              <br />
              of {incomeName}
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map(({ group, rate }) => (
            <GroupRows key={group.id} group={group} rate={rate} />
          ))}
          <TableRow>
            <TableCell component="th" scope="row" sx={cellSx}>
              <Box component="span" sx={nameSx}>
                <Swatch color={KEEP_COLOR} />
                You keep
              </Box>
            </TableCell>
            <TableCell align="right" sx={amountSx}>
              {formatCurrency(kept)}
            </TableCell>
            <TableCell align="right" sx={amountSx}>
              {formatCents(keptRate)}
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </Box>
  );
}
