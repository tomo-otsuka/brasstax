import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Link,
} from "@mui/material";
import { TAX_YEAR } from "../../constants/taxRates";

export const LegalModal = ({ open, onClose, type }) => {
  const isPrivacy = type === "privacy";
  const title = isPrivacy ? "Privacy Policy" : "Terms of Use";

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      scroll="paper"
      slotProps={{
        paper: {
          sx: {
            bgcolor: "#181b21",
            backgroundImage: "none",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            borderRadius: 3,
          },
        },
      }}
    >
      <DialogTitle sx={{ fontWeight: 800 }}>
        {title}
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: "block", mt: 0.5, fontWeight: 400 }}
        >
          Effective &amp; Last Updated: December 2026
        </Typography>
      </DialogTitle>
      <DialogContent dividers>
        {isPrivacy ? (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <Typography variant="body1">
              <strong>1. Data Minimization</strong>
              <br />
              This application operates on a &ldquo;Zero-Knowledge&rdquo;
              architecture regarding server-side storage. All calculations
              performed by the tools (Tax Estimator, Marriage Penalty, Social
              Security, Prop 13, IPO models, etc.) are executed strictly within
              your local browser environment.
            </Typography>
            <Typography variant="body1">
              <strong>2. Data Persistence</strong>
              <br />
              Any data you enter (income, filing status, etc.) effectively
              disappears when you close the tab. We do not use cookies or
              browser tracking storage to track behavior or store personal
              financial data across sessions, except for strictly functional URL
              parameters if you choose to share a link.
            </Typography>
            <Typography variant="body1">
              <strong>3. No Third-Party Analytics</strong>
              <br />
              We do not use external analytics trackers or advertising networks
              (such as Google Analytics) that could capture financial profile
              data. Because we do not set tracking or advertising cookies, no
              cookie consent banner is required.
            </Typography>
            <Typography variant="body1">
              <strong>4. Hosting &amp; Third-Party Resources</strong>
              <br />
              BrassTax is a static site hosted on GitHub Pages, which may log
              standard HTTP connection metadata (such as IP address and user
              agent) under GitHub&apos;s Privacy Statement, and loads web fonts
              from Google Fonts.
            </Typography>
            <Typography variant="body1">
              <strong>5. Contact</strong>
              <br />
              Questions or issues can be submitted via the project repository at{" "}
              <Link
                href="https://github.com/tomo-otsuka/brasstax"
                target="_blank"
                rel="noopener noreferrer"
              >
                github.com/tomo-otsuka/brasstax
              </Link>
              .
            </Typography>
          </Box>
        ) : (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <Typography variant="body1">
              <strong>1. Educational Purpose Only (No Advice)</strong>
              <br />
              The BrassTax application is strictly an educational tool designed
              to illustrate mathematical mechanics of taxes, retirement, and
              market index scenarios.{" "}
              <strong>
                It does not constitute tax, financial, investment, securities,
                retirement, or legal advice.
              </strong>{" "}
              Any hypothetical IPO or index-inclusion models are illustrative
              simulations only and are not offers, solicitations, or
              recommendations to buy, sell, or hold any security.
            </Typography>
            <Typography variant="body1">
              <strong>2. No Affiliation &amp; Trademarks</strong>
              <br />
              BrassTax is an independent project and is not affiliated with,
              endorsed by, or sponsored by the IRS, the Social Security
              Administration (SSA), the California Franchise Tax Board (FTB),
              SpaceX, Anthropic, or any other government agency or company
              referenced in its educational models. All trademarks belong to
              their respective owners.
            </Typography>
            <Typography variant="body1">
              <strong>3. Accuracy &amp; Limitation of Liability</strong>
              <br />
              While we strive to align our algorithms with {TAX_YEAR} tax tables
              and public assumptions, laws, regulations, and market conditions
              change frequently. We expressly disclaim liability for any errors,
              omissions, or financial, tax, or investment decisions made based
              on these outputs. To the maximum extent permitted by law, BrassTax
              and its creator(s) shall not be liable for any direct, indirect,
              incidental, consequential, or special damages arising from use of
              the site.
            </Typography>
            <Typography variant="body1">
              <strong>
                4. &ldquo;As-Is&rdquo; Provision &amp; Indemnification
              </strong>
              <br />
              The software is provided &ldquo;AS IS&rdquo;, without warranty of
              any kind, express or implied. You agree to indemnify and hold
              harmless BrassTax and its creator(s) from claims arising from your
              use of the tools or reliance on any output.
            </Typography>
            <Typography variant="body1">
              <strong>5. Governing Law &amp; Contact</strong>
              <br />
              These Terms are governed by the laws of the State of California,
              United States, without regard to conflict-of-law principles.
              Questions may be raised at{" "}
              <Link
                href="https://github.com/tomo-otsuka/brasstax"
                target="_blank"
                rel="noopener noreferrer"
              >
                github.com/tomo-otsuka/brasstax
              </Link>
              .
            </Typography>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
};
