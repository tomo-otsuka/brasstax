import React from "react";
import {
  Box,
  Typography,
  Paper,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
} from "@mui/material";
import { History } from "@mui/icons-material";
import { Bar } from "react-chartjs-2";
import { generationalData } from "../../data/socialSecurityData";
import { generationalValueData, generationalValueOptions } from "./charts";

export function GenerationalTab() {
  return (
    <Box>
      <Typography
        variant="h5"
        sx={{
          mb: 2,
          fontWeight: "bold",
          display: "flex",
          alignItems: "center",
          gap: 1.5,
        }}
      >
        <History color="primary" />
        Generational Outlook
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        <strong>Estimated Lifetime Value by Generation:</strong> Historically,
        Social Security represented a massive transfer of wealth to early
        retirees. As the system matured and the worker-to-beneficiary ratio
        shrank, the lifetime ROI has steadily declined. Millennials and Gen Z
        are currently projected to pay more into the system than they will
        receive back in real terms.
      </Typography>

      <Alert severity="info" sx={{ borderRadius: 2, mb: 4 }}>
        <Typography variant="body2">
          <strong>Historical Context & "Fairness":</strong> Social Security was
          enacted in 1935 during the Great Depression to prevent widespread
          poverty among the elderly, rather than to serve as an investment
          vehicle. The massive positive returns enjoyed by the Greatest and
          Silent generations were the result of deliberate postwar expansions.
          This functioned as an intentional social contract—a robust safety net
          rewarding cohorts who endured the Depression and fought in World War
          II and Korea. From that perspective, the early generational imbalance
          was a feature designed to protect those specific populations.
        </Typography>
      </Alert>
      <Box sx={{ height: 350, width: "100%", mb: 4 }}>
        <Bar data={generationalValueData} options={generationalValueOptions} />
      </Box>
      <Typography
        variant="subtitle2"
        color="primary"
        gutterBottom
        fontWeight="600"
      >
        QUALITATIVE OUTLOOK BY COHORT
      </Typography>
      <TableContainer
        component={Paper}
        elevation={0}
        variant="outlined"
        sx={{ borderRadius: 3 }}
      >
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: "bold", minWidth: 150 }}>
                Generation
              </TableCell>
              <TableCell sx={{ fontWeight: "bold" }}>Tax Experience</TableCell>
              <TableCell sx={{ fontWeight: "bold" }}>
                Expected Outcome / Benefit Risk
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {generationalData.map((g, idx) => (
              <TableRow key={idx}>
                <TableCell>
                  <Chip
                    label={g.generation}
                    size="small"
                    color={
                      g.generation.includes("Greatest") ||
                      g.generation.includes("Silent") ||
                      g.generation.includes("Boomers")
                        ? "success"
                        : g.generation.includes("Generation X")
                          ? "warning"
                          : "error"
                    }
                    variant="outlined"
                    sx={{ fontWeight: "bold" }}
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{g.taxExperience}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{g.outcome}</Typography>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
