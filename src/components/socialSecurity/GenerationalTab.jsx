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
        How each generation fares
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Early retirees got back far more than they paid in. The return has
        shrunk with each generation as tax rates rose and there were fewer
        workers per retiree. Millennials and Gen Z are projected to pay in more
        than they get back, after inflation.
      </Typography>

      <Alert severity="info" sx={{ borderRadius: 2, mb: 4 }}>
        <Typography variant="body2">
          <strong>Was that unfair?</strong> Social Security was created in 1935,
          during the Great Depression, to keep older people out of poverty, not
          to be an investment. The high returns for the Greatest and Silent
          generations came from deliberate expansions after the war. Seen that
          way, the imbalance was intentional: a safety net for people who lived
          through the Depression and fought in World War II and Korea.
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
        What each generation paid and can expect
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
              <TableCell sx={{ fontWeight: "bold" }}>What they paid</TableCell>
              <TableCell sx={{ fontWeight: "bold" }}>What they get</TableCell>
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
