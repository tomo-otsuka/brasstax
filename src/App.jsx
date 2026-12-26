import React, { Suspense, lazy, useState } from "react";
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
import { TOOLS } from "./tools.jsx";
import { LandingPage } from "./components/LandingPage.jsx";
import { Disclaimer } from "./components/common/Disclaimer.jsx";
import { useScrollToTopOnNavigate } from "./components/common/useScrollToTopOnNavigate.js";
import { useVisitKey } from "./components/common/useVisitKey.js";
import { ErrorBoundary } from "./components/common/ErrorBoundary.jsx";
import { ReactComponent as Logo } from "./brasstax-logo.svg";
import {
  AppBar,
  Tabs,
  Tab,
  Container,
  Box,
  Snackbar,
  Alert,
  CircularProgress,
  useMediaQuery,
  useTheme,
  IconButton,
  Menu,
  MenuItem,
} from "@mui/material";
import { Menu as MenuIcon } from "@mui/icons-material";

// Lazily load a named export so each tool ships in its own chunk.
const lazyNamed = (loader, exportName) =>
  lazy(() => loader().then((m) => ({ default: m[exportName] })));

const EstimatedTaxes = lazyNamed(
  () => import("./components/EstimatedTaxes.jsx"),
  "EstimatedTaxes",
);
const TaxRateExplorer = lazyNamed(
  () => import("./components/TaxRateExplorer.jsx"),
  "TaxRateExplorer",
);
const MarriagePenalty = lazyNamed(
  () => import("./components/MarriagePenalty"),
  "MarriagePenalty",
);
const StateTaxComparison = lazyNamed(
  () => import("./components/StateTaxComparison.jsx"),
  "StateTaxComparison",
);
const TradVsRoth = lazyNamed(
  () => import("./components/TradVsRoth.jsx"),
  "TradVsRoth",
);
const BonusTruth = lazyNamed(
  () => import("./components/BonusTruth.jsx"),
  "BonusTruth",
);
const Prop13Analysis = lazyNamed(
  () => import("./components/Prop13Analysis.jsx"),
  "Prop13Analysis",
);
const SocialSecurity = lazyNamed(
  () => import("./components/SocialSecurity.jsx"),
  "SocialSecurity",
);
const MegaCapIpoVisualizer = lazyNamed(
  () => import("./components/MegaCapIpoVisualizer.jsx"),
  "MegaCapIpoVisualizer",
);

const TOOL_COMPONENTS = {
  "/estimated-taxes": EstimatedTaxes,
  "/tax-rate-explorer": TaxRateExplorer,
  "/trad-vs-roth": TradVsRoth,
  "/marriage-penalty": MarriagePenalty,
  "/state-tax-comparison": StateTaxComparison,
  "/bonus-truth": BonusTruth,
  "/prop-13": Prop13Analysis,
  "/social-security": SocialSecurity,
  "/ipo-inclusion": MegaCapIpoVisualizer,
};

const navItems = TOOLS.map((tool) => ({
  ...tool,
  component: TOOL_COMPONENTS[tool.path],
}));

function App() {
  useScrollToTopOnNavigate();
  const visitKey = useVisitKey();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [open, setOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const theme = useTheme();
  // The tabs need about 1,280px to show every page name.
  const isMobile = useMediaQuery(theme.breakpoints.down(1280));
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
      <AppBar position="sticky">
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            maxWidth: "xl",
            mx: "auto",
            minHeight: 64,
            px: { xs: 2, md: 3 },
            gap: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
            <Link
              to="/"
              aria-label="Brass Tax home"
              style={{ textDecoration: "none", display: "flex" }}
            >
              <Logo style={{ height: 32, width: "auto" }} aria-hidden="true" />
            </Link>
          </Box>

          {isMobile ? (
            <>
              <IconButton
                color="inherit"
                aria-label="Open navigation menu"
                aria-haspopup="true"
                aria-expanded={Boolean(anchorEl)}
                edge="end"
                onClick={handleMenuOpen}
                sx={{
                  borderRadius: 2,
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  "&:hover": {
                    borderColor: "rgba(212, 175, 87, 0.45)",
                    bgcolor: "rgba(212, 175, 87, 0.08)",
                  },
                }}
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
                    sx={{
                      gap: 1.5,
                      py: 1.1,
                      px: 2,
                      mx: 0.75,
                      borderRadius: 1.5,
                      fontSize: "0.9rem",
                      "& .MuiSvgIcon-root": {
                        fontSize: 18,
                        color:
                          location.pathname === item.path
                            ? "primary.main"
                            : "text.secondary",
                      },
                      "&.Mui-selected": {
                        bgcolor: "rgba(212, 175, 87, 0.12)",
                        color: "text.primary",
                        fontWeight: 600,
                        "&:hover": {
                          bgcolor: "rgba(212, 175, 87, 0.18)",
                        },
                      },
                    }}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </MenuItem>
                ))}
              </Menu>
            </>
          ) : (
            <Tabs
              value={activeTab}
              variant="scrollable"
              scrollButtons="auto"
              textColor="inherit"
              indicatorColor="primary"
              sx={{
                minWidth: 0,
                mx: "auto",
                "& .MuiTab-root": {
                  fontSize: "0.84rem",
                  textTransform: "none",
                  minWidth: "auto",
                  minHeight: 64,
                  px: { lg: 1.25, xl: 1.75 },
                  fontWeight: 500,
                  color: "text.secondary",
                  opacity: 1,
                  "&:hover": {
                    color: "text.primary",
                    bgcolor: "rgba(255, 255, 255, 0.04)",
                  },
                },
                "& .Mui-selected": {
                  color: "#f4f4f5 !important",
                  fontWeight: 600,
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
                />
              ))}
            </Tabs>
          )}
        </Box>
      </AppBar>
      <Box
        sx={{ pt: { xs: 3, md: 4 }, pb: 8, minHeight: "calc(100vh - 64px)" }}
      >
        <Container
          maxWidth={location.pathname === "/ipo-inclusion" ? "xl" : "lg"}
          sx={{
            px:
              location.pathname === "/ipo-inclusion"
                ? { xs: 2, md: 4, lg: 6 }
                : undefined,
          }}
        >
          <main>
            <ErrorBoundary
              resetKey={`${location.pathname} ${visitKey}`}
              onGoHome={() => navigate("/")}
            >
              <Suspense
                fallback={
                  <Box
                    sx={{ display: "flex", justifyContent: "center", py: 10 }}
                  >
                    <CircularProgress />
                  </Box>
                }
              >
                <Routes>
                  <Route path="/" element={<LandingPage />} />
                  {navItems.map(({ path, component: Tool }) => (
                    <Route
                      key={path}
                      path={path}
                      element={
                        <Tool
                          key={visitKey}
                          searchParams={searchParams}
                          setSearchParams={setSearchParams}
                          showSnackbar={showSnackbar}
                        />
                      }
                    />
                  ))}
                  <Route
                    path="/spcx-ipo"
                    element={
                      <Navigate to="/ipo-inclusion?ticker=spcx" replace />
                    }
                  />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </main>
          <Disclaimer />
        </Container>
      </Box>
      <Snackbar open={open} autoHideDuration={3000} onClose={handleClose}>
        <Alert onClose={handleClose} severity="success" sx={{ width: "100%" }}>
          Link copied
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
