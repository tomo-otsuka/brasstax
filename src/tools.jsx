import React from "react";
import {
  MonetizationOn,
  BarChart,
  Timeline,
  People,
  Public,
  FactCheck,
  Gavel,
  Security,
  RocketLaunch,
} from "@mui/icons-material";

/**
 * Every tool page, in display order. App.jsx builds its routes and nav from
 * this list, and the landing page builds its cards from it.
 */
export const TOOLS = [
  {
    label: "Estimated Taxes",
    path: "/estimated-taxes",
    icon: <MonetizationOn />,
  },
  {
    label: "Tax Rate Explorer",
    path: "/tax-rate-explorer",
    icon: <BarChart />,
  },
  { label: "Trad vs Roth", path: "/trad-vs-roth", icon: <Timeline /> },
  { label: "Marriage Penalty", path: "/marriage-penalty", icon: <People /> },
  {
    label: "State Tax Comparison",
    path: "/state-tax-comparison",
    icon: <Public />,
  },
  { label: "Bonus Truth", path: "/bonus-truth", icon: <FactCheck /> },
  { label: "Prop 13 Analysis", path: "/prop-13", icon: <Gavel /> },
  { label: "Social Security", path: "/social-security", icon: <Security /> },
  { label: "Mega-Cap IPOs", path: "/ipo-inclusion", icon: <RocketLaunch /> },
];
