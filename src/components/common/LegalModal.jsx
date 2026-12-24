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
import { TAX_YEARS } from "../../constants/taxRates";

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
          Effective and last updated: December 2026
        </Typography>
      </DialogTitle>
      <DialogContent dividers>
        {isPrivacy ? (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <Typography variant="body1">
              <strong>1. Your numbers stay with you</strong>
              <br />
              Every calculation runs in your browser. The numbers you enter are
              never sent to us, and we have no server that stores them.
            </Typography>
            <Typography variant="body1">
              <strong>2. What your browser keeps</strong>
              <br />
              We do not use cookies or browser storage. Most tools add what you
              enter (income, filing status, and so on) to the page address so
              that you can bookmark or share it. That means your numbers can
              stay in your browser history, and anyone you send the link to can
              see them.
            </Typography>
            <Typography variant="body1">
              <strong>3. No analytics or ads</strong>
              <br />
              We do not use analytics trackers (such as Google Analytics) or
              advertising networks. Because we do not set tracking or
              advertising cookies, there is no cookie banner.
            </Typography>
            <Typography variant="body1">
              <strong>4. Hosting and fonts</strong>
              <br />
              Brass Tax is a static site hosted on GitHub Pages, which may log
              standard connection details (such as your IP address and browser
              type) under GitHub&apos;s Privacy Statement. It loads fonts from
              Google Fonts, so Google receives similar details.
            </Typography>
            <Typography variant="body1">
              <strong>5. Contact</strong>
              <br />
              Send questions or report problems at{" "}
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
              The Brass Tax application is strictly an educational tool designed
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
              Brass Tax is an independent project and is not affiliated with,
              endorsed by, or sponsored by the IRS, the Social Security
              Administration (SSA), the California Franchise Tax Board (FTB),
              SpaceX, Anthropic, or any other government agency or company
              referenced in its educational models. All trademarks belong to
              their respective owners.
            </Typography>
            <Typography variant="body1">
              <strong>3. Accuracy &amp; Limitation of Liability</strong>
              <br />
              While we strive to align our algorithms with{" "}
              {TAX_YEARS.join(" and ")} tax tables and public assumptions, laws,
              regulations, and market conditions change frequently. We expressly
              disclaim liability for any errors, omissions, or financial, tax,
              or investment decisions made based on these outputs. To the
              maximum extent permitted by law, Brass Tax and its creator(s)
              shall not be liable for any direct, indirect, incidental,
              consequential, or special damages arising from use of the site.
            </Typography>
            <Typography variant="body1">
              <strong>
                4. &ldquo;As-Is&rdquo; Provision &amp; Indemnification
              </strong>
              <br />
              The software is provided &ldquo;AS IS&rdquo;, without warranty of
              any kind, express or implied. You agree to indemnify and hold
              harmless Brass Tax and its creator(s) from claims arising from
              your use of the tools or reliance on any output.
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
