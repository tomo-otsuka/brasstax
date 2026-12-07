import React from "react";
import {
  Box,
  Typography,
  Grid,
  Card,
  CardActionArea,
  CardContent,
  keyframes,
} from "@mui/material";
import { Link } from "react-router-dom";
import {
  ArrowForward,
  MonetizationOn,
  BarChart,
  People,
  Public,
  Timeline,
  FactCheck,
  Gavel,
  Security,
  RocketLaunch,
} from "@mui/icons-material";
import { usePageMeta } from "./common/usePageMeta";
import { TAX_YEAR } from "../constants/taxRates";

const fadeInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(14px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const tools = [
  {
    title: "Estimated Taxes",
    category: "Taxes",
    description:
      "Calculate your quarterly estimated tax payments using the annualized income method.",
    path: "/estimated-taxes",
    buttonText: "Get Started",
    delay: "0.05s",
    icon: <MonetizationOn />,
    color: "#d4af57", // Brushed Brass
  },
  {
    title: "Tax Rate Explorer",
    category: "Taxes",
    description:
      "See exactly how each dollar is taxed with an interactive visualization of marginal vs. effective rates.",
    path: "/tax-rate-explorer",
    buttonText: "Explore Rates",
    delay: "0.1s",
    icon: <BarChart />,
    color: "#60a5fa", // Steel Blue
  },
  {
    title: "Trad vs Roth",
    category: "Retirement",
    description:
      "Analyze whether a Traditional or Roth contribution yields a higher estimated net result for your long-term retirement planning.",
    path: "/trad-vs-roth",
    buttonText: "Compare Plans",
    delay: "0.15s",
    icon: <Timeline />,
    color: "#fb7185", // Soft Coral
  },
  {
    title: "Marriage Penalty",
    category: "Taxes",
    description:
      "Find out if saying 'I do' will impact your estimated tax liability based on your unique income profiles.",
    path: "/marriage-penalty",
    buttonText: "Calculate Impact",
    delay: "0.2s",
    icon: <People />,
    color: "#a78bfa", // Slate Violet
  },
  {
    title: "State Tax Comparison",
    category: "Taxes",
    description:
      "Compare your total tax burden across different states, including income tax impact for all 50 states and D.C.",
    path: "/state-tax-comparison",
    buttonText: "Compare States",
    delay: "0.25s",
    icon: <Public />,
    color: "#34d399", // Emerald
  },
  {
    title: "Bonus Truth",
    category: "Taxes",
    description:
      "Understand how your bonus is actually taxed vs. withheld, and whether you'll owe more or get a refund.",
    path: "/bonus-truth",
    buttonText: "Check Your Bonus",
    delay: "0.3s",
    icon: <FactCheck />,
    color: "#f59e0b", // Amber
  },
  {
    title: "Prop 13 Analysis",
    category: "Policy",
    description:
      "See how California's same-rule system creates a two-tier tax outcome based on timing.",
    path: "/prop-13",
    buttonText: "Analyze Prop 13",
    delay: "0.35s",
    icon: <Gavel />,
    color: "#d4af57", // Brushed Brass
  },
  {
    title: "Social Security",
    category: "Retirement",
    description:
      "Explore the complete history of Social Security — from its 1935 origins to the projected 2032–2034 trust fund depletion, including who benefits most and least.",
    path: "/social-security",
    buttonText: "Explore History",
    delay: "0.4s",
    icon: <Security />,
    color: "#60a5fa", // Steel Blue
  },
  {
    title: "Mega-Cap IPOs",
    category: "Markets",
    description:
      "Model index inclusion timelines, float dynamics, and forced buying pressure for trillion-dollar IPOs like SpaceX (SPCX) and Anthropic (ANT).",
    path: "/ipo-inclusion",
    buttonText: "Model IPOs",
    delay: "0.45s",
    icon: <RocketLaunch />,
    color: "#4fd1c5", // Slate Teal
  },
];

const highlights = [
  "9 Interactive Models",
  `${TAX_YEAR} Federal & State Brackets`,
  "Zero Tracking / Runs Locally",
];

export const LandingPage = () => {
  usePageMeta({
    title: "Personal Finance & Tax Tools",
    description:
      "Brass Tax provides free tools to calculate estimated taxes, explore marginal rates, analyze Prop 13, and model mega-cap IPO index inclusions.",
  });

  return (
    <Box
      sx={{
        position: "relative",
        textAlign: "center",
        pt: { xs: 2, md: 4 },
        pb: 2,
        animation: `${fadeInUp} 0.6s ease-out`,
      }}
    >
      {/* Hero Section */}
      <Box sx={{ maxWidth: 820, mx: "auto", mb: { xs: 6, md: 8 } }}>
        <Box
          sx={{
            display: "inline-flex",
            alignItems: "center",
            gap: 1.25,
            px: 1.75,
            py: 0.6,
            mb: 3,
            borderRadius: 99,
            bgcolor: "rgba(212, 175, 87, 0.08)",
            border: "1px solid rgba(212, 175, 87, 0.28)",
          }}
        >
          <Box
            sx={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              bgcolor: "primary.main",
              boxShadow: "0 0 8px rgba(212, 175, 87, 0.8)",
            }}
          />
          <Typography
            variant="caption"
            sx={{
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 600,
              letterSpacing: "0.08em",
              color: "primary.light",
              fontSize: "0.72rem",
            }}
          >
            {TAX_YEAR} TAX &amp; FINANCIAL MODELS • 100% CLIENT-SIDE
          </Typography>
        </Box>

        <Typography
          variant="h1"
          sx={{
            mb: 2.5,
            fontWeight: 800,
            letterSpacing: "-0.03em",
            lineHeight: 1.08,
            fontSize: { xs: "2.4rem", sm: "3.25rem", md: "4rem" },
            color: "text.primary",
          }}
        >
          Welcome to{" "}
          <Box
            component="span"
            sx={{
              background:
                "linear-gradient(135deg, #f3dfa2 0%, #d4af57 55%, #b28a35 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Brass Tax
          </Box>
        </Typography>

        <Typography
          variant="h6"
          color="text.secondary"
          sx={{
            mb: 4,
            fontWeight: 400,
            maxWidth: "660px",
            mx: "auto",
            lineHeight: 1.65,
            fontSize: { xs: "1.02rem", md: "1.2rem" },
            fontFamily: "'Inter', sans-serif",
          }}
        >
          A few tools I built because I was curious about how the numbers
          actually add up. No advisors, no jargon—just math.
        </Typography>

        <Box
          sx={{
            display: "inline-flex",
            flexWrap: "wrap",
            justifyContent: "center",
            alignItems: "center",
            gap: { xs: 1.5, sm: 3 },
            px: { xs: 2, sm: 3 },
            py: 1.1,
            borderRadius: 2.5,
            bgcolor: "rgba(255, 255, 255, 0.02)",
            border: "1px solid rgba(255, 255, 255, 0.07)",
          }}
        >
          {highlights.map((item, idx) => (
            <Box
              key={item}
              sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
            >
              {idx > 0 && (
                <Box
                  sx={{
                    display: { xs: "none", sm: "block" },
                    width: 4,
                    height: 4,
                    borderRadius: "50%",
                    bgcolor: "rgba(212, 175, 87, 0.45)",
                  }}
                />
              )}
              <Typography
                variant="caption"
                sx={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: "0.75rem",
                  fontWeight: 500,
                  color: "text.secondary",
                }}
              >
                {item}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* Tool Directory Header */}
      <Typography
        variant="overline"
        component="h2"
        sx={{
          mb: 3,
          letterSpacing: 3.5,
          fontFamily: "'JetBrains Mono', monospace",
          fontWeight: 600,
          color: "primary.main",
          display: "block",
          fontSize: "0.75rem",
        }}
      >
        ANALYSIS TOOLS
      </Typography>

      {/* Tool Directory Grid */}
      <Grid container spacing={2.5} justifyContent="center" sx={{ mb: 10 }}>
        {tools.map((tool) => (
          <Grid
            key={tool.title}
            size={{ xs: 12, sm: 6, md: 4 }}
            sx={{
              animation: `${fadeInUp} 0.55s ease-out`,
              animationFillMode: "both",
              animationDelay: tool.delay,
            }}
          >
            <Card
              sx={{
                height: "100%",
                display: "flex",
                transition:
                  "transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease",
                "&:hover": {
                  transform: "translateY(-4px)",
                  borderColor: `${tool.color}66`,
                  boxShadow: `0 16px 32px -16px ${tool.color}44, inset 0 1px 0 rgba(255, 255, 255, 0.06)`,
                  "& .tool-arrow": {
                    transform: "translateX(4px)",
                    color: tool.color,
                  },
                },
              }}
            >
              <CardActionArea
                component={Link}
                to={tool.path}
                sx={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "stretch",
                  justifyContent: "space-between",
                  p: 0,
                }}
              >
                <CardContent
                  sx={{ textAlign: "left", p: 3, pb: 2, width: "100%" }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      mb: 2.5,
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 44,
                        height: 44,
                        borderRadius: 2,
                        background: `linear-gradient(135deg, ${tool.color}1c 0%, ${tool.color}0a 100%)`,
                        color: tool.color,
                        border: `1px solid ${tool.color}3d`,
                      }}
                    >
                      {React.cloneElement(tool.icon, { fontSize: "small" })}
                    </Box>
                    <Typography
                      variant="caption"
                      sx={{
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: "0.7rem",
                        fontWeight: 600,
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
                        color: "text.secondary",
                        px: 1.25,
                        py: 0.4,
                        borderRadius: 1,
                        bgcolor: "rgba(255, 255, 255, 0.03)",
                        border: "1px solid rgba(255, 255, 255, 0.07)",
                      }}
                    >
                      {tool.category}
                    </Typography>
                  </Box>

                  <Typography
                    variant="h5"
                    component="h3"
                    gutterBottom
                    sx={{
                      fontWeight: 700,
                      mb: 1,
                      letterSpacing: "-0.015em",
                      color: "text.primary",
                    }}
                  >
                    {tool.title}
                  </Typography>
                  <Typography
                    color="text.secondary"
                    variant="body2"
                    sx={{ lineHeight: 1.65 }}
                  >
                    {tool.description}
                  </Typography>
                </CardContent>

                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    px: 3,
                    pb: 2.5,
                    pt: 1.5,
                    borderTop: "1px solid rgba(255, 255, 255, 0.05)",
                    width: "100%",
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 600,
                      color: tool.color,
                    }}
                  >
                    {tool.buttonText}
                  </Typography>
                  <ArrowForward
                    className="tool-arrow"
                    sx={{
                      fontSize: 18,
                      color: "text.secondary",
                      transition: "transform 0.2s ease, color 0.2s ease",
                    }}
                  />
                </Box>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Manifesto Footer Block */}
      <Box
        sx={{
          my: 6,
          maxWidth: "880px",
          mx: "auto",
          textAlign: "center",
          p: { xs: 4, md: 6 },
          background:
            "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(212, 175, 87, 0.07), transparent 70%), #121418",
          borderRadius: 3.5,
          border: "1px solid rgba(255, 255, 255, 0.08)",
          position: "relative",
          overflow: "hidden",
          "&::before": {
            content: '""',
            position: "absolute",
            top: 0,
            left: "15%",
            right: "15%",
            height: "1px",
            background:
              "linear-gradient(90deg, transparent, rgba(212, 175, 87, 0.6), transparent)",
          },
        }}
      >
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 800, mb: 2.5 }}>
          Getting down to{" "}
          <Box component="span" sx={{ color: "primary.main" }}>
            brass tacks
          </Box>
        </Typography>
        <Typography
          variant="body1"
          sx={{
            fontSize: { xs: "1.02rem", md: "1.15rem" },
            color: "text.secondary",
            maxWidth: "660px",
            mx: "auto",
            lineHeight: 1.7,
            mb: 3,
          }}
        >
          We strip away the noise and focus on the essential facts. Just a dev
          project designed to make the tax code a little less of a black box.
        </Typography>
        <Typography
          variant="caption"
          sx={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: "0.78rem",
            color: "primary.main",
            fontWeight: 600,
            letterSpacing: 3,
            opacity: 0.85,
          }}
        >
          - MEANDERING MATH -
        </Typography>
      </Box>
    </Box>
  );
};
