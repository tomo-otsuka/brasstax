import React, { useState } from "react";
import {
  HashRouter as Router,
  Routes,
  Route,
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { EstimatedTaxes } from "./components/EstimatedTaxes.jsx";
import { TaxRateExplorer } from "./components/TaxRateExplorer.jsx";
import { MarriagePenalty } from "./components/MarriagePenalty";
import { StateTaxComparison } from "./components/StateTaxComparison.jsx";
import { TradVsRoth } from "./components/TradVsRoth.jsx";
import { LandingPage } from "./components/LandingPage.jsx";
import { BonusTruth } from "./components/BonusTruth.jsx";
import { Prop13Analysis } from "./components/Prop13Analysis.jsx";
import { SocialSecurity } from "./components/SocialSecurity.jsx";
import { MegaCapIpoVisualizer } from "./components/MegaCapIpoVisualizer.jsx";
import { Disclaimer } from "./components/common/Disclaimer.jsx";
import { ReactComponent as Logo } from "./brasstax-logo.svg";
import {
  AppBar,
  Tabs,
  Tab,
  Container,
  Box,
  Snackbar,
  Alert,
  useMediaQuery,
  useTheme,
  IconButton,
  Menu,
  MenuItem,
} from "@mui/material";
import {
  MonetizationOn,
  BarChart,
  People,
  Public,
  Timeline,
  Menu as MenuIcon,
  Security,
  Gavel,
  RocketLaunch,
  FactCheck,
} from "@mui/icons-material";

const navItems = [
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
  {
    label: "Trad vs Roth",
    path: "/trad-vs-roth",
    icon: <Timeline />,
  },
  {
    label: "Marriage Penalty",
    path: "/marriage-penalty",
    icon: <People />,
  },
  {
    label: "State Tax Comparison",
    path: "/state-tax-comparison",
    icon: <Public />,
  },
  {
    label: "Bonus Truth",
    path: "/bonus-truth",
    icon: <FactCheck />,
  },
  {
    label: "Prop 13 Analysis",
    path: "/prop-13",
    icon: <Gavel />,
  },
  {
    label: "Social Security",
    path: "/social-security",
    icon: <Security />,
  },
  {
    label: "Mega-Cap IPOs",
    path: "/ipo-inclusion",
    icon: <RocketLaunch />,
  },
];

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [open, setOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("lg"));
  const activeTab = navItems.some((item) => item.path === location.pathname)
    ? location.pathname
    : false;

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleMenuItemClick = (path) => {
    navigate(path);
    handleMenuClose();
  };

  const showSnackbar = () => {
    setOpen(true);
  };

  const handleClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setOpen(false);
  };

  return (
    <>
      <AppBar position="static">
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            minHeight: 64,
            px: 2,
            gap: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
            <Link to="/" style={{ textDecoration: "none", display: "flex" }}>
              <Logo style={{ height: 32, width: "auto" }} />
            </Link>
          </Box>

          {isMobile ? (
            <>
              <IconButton
                color="inherit"
                aria-label="open drawer"
                edge="end"
                onClick={handleMenuOpen}
              >
                <MenuIcon />
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
              >
                {navItems.map((item) => (
                  <MenuItem
                    key={item.path}
                    onClick={() => handleMenuItemClick(item.path)}
                    selected={location.pathname === item.path}
                  >
                    {item.icon}
                    <span style={{ marginLeft: "8px" }}>{item.label}</span>
                  </MenuItem>
                ))}
              </Menu>
            </>
          ) : (
            <Tabs
              value={activeTab}
              onChange={(event, newValue) => {
                navigate(newValue);
              }}
              variant="scrollable"
              scrollButtons="auto"
              textColor="inherit"
              indicatorColor="primary"
              sx={{
                minWidth: 0,
                mx: "auto",
                "& .MuiTab-root": {
                  fontSize: "0.875rem",
                  textTransform: "none",
                  minWidth: 110,
                  fontWeight: 500,
                  opacity: 0.7,
                },
                "& .Mui-selected": {
                  color: "#fff !important",
                  fontWeight: 700,
                  opacity: 1,
                },
              }}
            >
              {navItems.map((item) => (
                <Tab
                  key={item.path}
                  label={item.label}
                  value={item.path}
                  component={Link}
                  to={item.path}
                  icon={item.icon}
                  iconPosition="start"
                  sx={{ minHeight: 64 }}
                />
              ))}
            </Tabs>
          )}
        </Box>
      </AppBar>
      <Box sx={{ pt: 2, pb: 8, minHeight: "100vh" }}>
        <Container
          maxWidth={location.pathname === "/ipo-inclusion" ? "xl" : "lg"}
          sx={{
            px:
              location.pathname === "/ipo-inclusion"
                ? { xs: 2, md: 4, lg: 6 }
                : undefined,
          }}
        >
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route
              path="/estimated-taxes"
              element={
                <EstimatedTaxes
                  searchParams={searchParams}
                  setSearchParams={setSearchParams}
                  showSnackbar={showSnackbar}
                />
              }
            />
            <Route
              path="/tax-rate-explorer"
              element={
                <TaxRateExplorer
                  searchParams={searchParams}
                  setSearchParams={setSearchParams}
                  showSnackbar={showSnackbar}
                />
              }
            />
            <Route
              path="/marriage-penalty"
              element={
                <MarriagePenalty
                  searchParams={searchParams}
                  setSearchParams={setSearchParams}
                  showSnackbar={showSnackbar}
                />
              }
            />
            <Route
              path="/state-tax-comparison"
              element={
                <StateTaxComparison
                  searchParams={searchParams}
                  setSearchParams={setSearchParams}
                  showSnackbar={showSnackbar}
                />
              }
            />
            <Route
              path="/trad-vs-roth"
              element={
                <TradVsRoth
                  searchParams={searchParams}
                  setSearchParams={setSearchParams}
                  showSnackbar={showSnackbar}
                />
              }
            />
            <Route
              path="/bonus-truth"
              element={
                <BonusTruth
                  searchParams={searchParams}
                  setSearchParams={setSearchParams}
                  showSnackbar={showSnackbar}
                />
              }
            />
            <Route
              path="/prop-13"
              element={
                <Prop13Analysis
                  searchParams={searchParams}
                  setSearchParams={setSearchParams}
                  showSnackbar={showSnackbar}
                />
              }
            />
            <Route
              path="/social-security"
              element={
                <SocialSecurity
                  searchParams={searchParams}
                  setSearchParams={setSearchParams}
                  showSnackbar={showSnackbar}
                />
              }
            />
            <Route
              path="/ipo-inclusion"
              element={
                <MegaCapIpoVisualizer
                  searchParams={searchParams}
                  setSearchParams={setSearchParams}
                  showSnackbar={showSnackbar}
                />
              }
            />
            <Route
              path="/spcx-ipo"
              element={<Navigate to="/ipo-inclusion?ticker=spcx" replace />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <Disclaimer />
        </Container>
      </Box>
      <Snackbar open={open} autoHideDuration={3000} onClose={handleClose}>
        <Alert onClose={handleClose} severity="success" sx={{ width: "100%" }}>
          Link copied to clipboard!
        </Alert>
      </Snackbar>
    </>
  );
}

function AppWrapper() {
  return (
    <Router>
      <App />
    </Router>
  );
}

export default AppWrapper;
