import React from "react";
import { Box, Button, Paper, Typography } from "@mui/material";
import { formatCurrency } from "../../utils/formatters";
import { describePayment } from "./PaymentSummary";

/**
 * On narrow screens, keeps the payment at the bottom of the screen while the
 * inputs above the full result are in view.
 */
export function PaymentBar({ results, onShowDetails }) {
  return (
    <Paper
      elevation={8}
      sx={{
        display: { xs: "flex", md: "none" },
        alignItems: "center",
        justifyContent: "space-between",
        gap: 2,
        position: "sticky",
        bottom: 8,
        zIndex: 2,
        mt: 2,
        px: 2,
        py: 1,
        border: "1px solid rgba(212, 175, 87, 0.35)",
      }}
    >
      <Box>
        <Typography
          sx={{ fontWeight: 700, color: "primary.main", lineHeight: 1.3 }}
        >
          {formatCurrency(Math.max(0, results.taxesOwed))}
        </Typography>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: "block", lineHeight: 1.3 }}
        >
          {describePayment(results)}
        </Typography>
      </Box>
      <Button size="small" onClick={onShowDetails} sx={{ flexShrink: 0 }}>
        Details
      </Button>
    </Paper>
  );
}
