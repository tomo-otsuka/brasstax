import React from "react";
import {
  Box,
  Typography,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
} from "@mui/material";
import { formatCurrency, formatSignedCurrency } from "../../utils/formatters";
import { taxLabel } from "../../utils/taxLabel";

const DIFFERENCE_COLORS = {
  1: "error.main",
  [-1]: "success.main",
  0: "text.secondary",
};

/**
 * Joint taxes next to another way of filing, tax by tax. Leaves out taxes that
 * are $0 both ways. `other` and `joint` are breakdowns from `calculateTax`.
 */
export function TaxComparisonTable({ other, joint, otherLabel, ariaLabel }) {
  const rows = Object.keys(joint)
    .map((key) => ({
      key,
      otherTax: other[key] || 0,
      jointTax: joint[key] || 0,
      isTotal: key === "Total Tax",
    }))
    .filter(
      ({ otherTax, jointTax, isTotal }) =>
        isTotal || Math.round(otherTax) !== 0 || Math.round(jointTax) !== 0,
    );

  return (
    <Box component="section">
      <Typography variant="h6" sx={{ mb: 2, px: 1, fontWeight: 600 }}>
        Breakdown by tax
      </Typography>
      <TableContainer
        component={Paper}
        elevation={0}
        variant="outlined"
        sx={{ borderRadius: 1, overflowX: "auto" }}
      >
        <Table
          aria-label={ariaLabel}
          sx={{
            // Tight enough on phones to fit all four columns.
            "& .MuiTableCell-root": {
              px: { xs: 0.5, sm: 2 },
              py: 1.5,
              fontSize: { xs: "0.75rem", sm: "1rem" },
            },
            "& .MuiTableCell-head": {
              fontSize: { xs: "0.6rem", sm: "0.75rem" },
              letterSpacing: { xs: 0, sm: "0.05em" },
              fontWeight: 700,
            },
            "& .MuiTableCell-root:first-of-type": { pl: { xs: 1, sm: 2 } },
            "& .MuiTableCell-root:last-of-type": { pr: { xs: 1, sm: 2 } },
          }}
        >
          <TableHead>
            <TableRow sx={{ bgcolor: "action.hover" }}>
              <TableCell>Tax</TableCell>
              <TableCell align="right">{otherLabel}</TableCell>
              <TableCell align="right">Jointly</TableCell>
              <TableCell align="right">Difference</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map(({ key, otherTax, jointTax, isTotal }) => {
              const difference = jointTax - otherTax;
              return (
                <TableRow
                  key={key}
                  sx={{ bgcolor: isTotal ? "action.selected" : "inherit" }}
                >
                  <TableCell
                    component="th"
                    scope="row"
                    sx={{ fontWeight: isTotal ? 700 : 500 }}
                  >
                    {taxLabel(key)}
                  </TableCell>
                  <TableCell align="right">
                    {formatCurrency(otherTax)}
                  </TableCell>
                  <TableCell align="right">
                    {formatCurrency(jointTax)}
                  </TableCell>
                  <TableCell
                    align="right"
                    sx={{
                      color:
                        DIFFERENCE_COLORS[Math.sign(Math.round(difference))],
                      fontWeight: isTotal ? 700 : 600,
                    }}
                  >
                    {formatSignedCurrency(difference)}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
