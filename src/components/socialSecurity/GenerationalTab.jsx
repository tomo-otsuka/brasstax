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
  Link,
} from "@mui/material";
import { History } from "@mui/icons-material";
import { Bar } from "react-chartjs-2";
import { generationalData } from "../../data/socialSecurityData";
import { generationalValueData, generationalValueOptions } from "./charts";

// Phones are too narrow for three columns, so each row becomes a stacked block.
const stackOnPhones = (theme) => ({
  [theme.breakpoints.down("sm")]: {
    "& thead": { display: "none" },
    "&, & tbody, & tr, & td": { display: "block" },
    "& tr": { py: 1.5, borderBottom: 1, borderColor: "divider" },
    "& tr:last-of-type": { borderBottom: 0 },
    "& td": { border: 0, py: 0.75 },
  },
});

function PhoneLabel({ children }) {
  return (
    <Typography
      variant="caption"
      color="text.secondary"
      sx={{ display: { xs: "block", sm: "none" } }}
    >
      {children}
    </Typography>
  );
}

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
        The first retirees got back far more than they paid in. Counting
        interest, the return then fell, and average earners born in the 1930s
        and 1940s got back less than they paid. Later generations are promised
        more, but would also get back less than they paid if benefits are cut
        when the trust funds run out.
      </Typography>

      <Alert severity="info" sx={{ borderRadius: 2, mb: 4 }}>
        <Typography variant="body2">
          <strong>Was that unfair?</strong> Social Security was created in 1935,
          during the Great Depression, to keep older people out of poverty, not
          to be an investment. The first retirees got full benefits after paying
          in for only a few years, and later expansions raised benefits for
          people who had already paid most of their taxes. That was a choice: a
          safety net for people who lived through the Depression and World War
          II.
        </Typography>
      </Alert>
      <Box sx={{ height: 350, width: "100%", mb: 1 }}>
        <Bar
          data={generationalValueData}
          options={generationalValueOptions}
          aria-label="Bar chart of Social Security's value to each generation"
        />
      </Box>
      <Typography
        variant="caption"
        color="text.secondary"
        component="p"
        sx={{ mb: 4 }}
      >
        <Link
          href="https://www.ssa.gov/oact/NOTES/ran7/an2025-7.pdf"
          target="_blank"
          rel="noopener noreferrer"
        >
          Social Security&apos;s estimates
        </Link>{" "}
        for an average-earning single man born in the year shown, counting
        interest and both the worker&apos;s and employer&apos;s taxes. Women and
        married couples with one earner get back more.
      </Typography>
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
        <Table size="small" sx={stackOnPhones}>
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
            {generationalData.map((g) => (
              <TableRow key={g.generation}>
                <TableCell>
                  <Chip
                    label={g.generation}
                    size="small"
                    variant="outlined"
                    sx={{ fontWeight: "bold" }}
                  />
                </TableCell>
                <TableCell>
                  <PhoneLabel>What they paid</PhoneLabel>
                  <Typography variant="body2">{g.taxExperience}</Typography>
                </TableCell>
                <TableCell>
                  <PhoneLabel>What they get</PhoneLabel>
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
