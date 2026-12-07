import React, { useState } from "react";
import { Box, Typography, Button, Link } from "@mui/material";
import { ShieldOutlined } from "@mui/icons-material";
import { TAX_YEAR } from "../../constants/taxRates";
import { LegalModal } from "./LegalModal";

export const Disclaimer = () => {
  const [modalType, setModalType] = useState(null); // 'terms' | 'privacy' | null

  return (
    <Box
      component="footer"
      sx={{
        mt: 10,
        pt: 4,
        pb: 5,
        borderTop: "1px solid",
        borderColor: "divider",
        textAlign: "center",
      }}
    >
      <Box sx={{ display: "flex", justifyContent: "center", gap: 2, mb: 2 }}>
        <Button
          size="small"
          color="inherit"
          sx={{
            textTransform: "none",
            fontSize: "0.78rem",
            color: "text.secondary",
            "&:hover": { color: "primary.light" },
          }}
          onClick={() => setModalType("terms")}
        >
          Terms of Use
        </Button>
        <Button
          size="small"
          color="inherit"
          sx={{
            textTransform: "none",
            fontSize: "0.78rem",
            color: "text.secondary",
            "&:hover": { color: "primary.light" },
          }}
          onClick={() => setModalType("privacy")}
        >
          Privacy Policy
        </Button>
      </Box>

      <Typography
        variant="caption"
        color="text.secondary"
        sx={{
          display: "block",
          mb: 2,
          maxWidth: 640,
          mx: "auto",
          px: 2,
          lineHeight: 1.6,
        }}
      >
        <strong>Disclaimer:</strong> This application is for mathematical
        illustration and educational purposes only. It does not constitute
        financial, tax, investment, securities, retirement, or legal advice.
        Calculations and models (including {TAX_YEAR} tax, Social Security, Prop
        13, and hypothetical IPO scenarios) are simplified educational
        estimates. Always consult a qualified professional before making
        financial decisions. Use at your own risk.
      </Typography>

      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 1,
        }}
      >
        <ShieldOutlined sx={{ fontSize: 16, color: "primary.main" }} />
        <Typography variant="caption" color="text.secondary">
          Local Processing • Zero-Knowledge Architecture •{" "}
          <Link
            href="https://github.com/tomo-otsuka/brasstax"
            color="inherit"
            underline="hover"
            target="_blank"
            rel="noopener noreferrer"
            sx={{ "&:hover": { color: "primary.light" } }}
          >
            View Source
          </Link>
        </Typography>
      </Box>

      <LegalModal
        open={!!modalType}
        type={modalType}
        onClose={() => setModalType(null)}
      />
    </Box>
  );
};
