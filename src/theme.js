import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#d4af57", // Brushed Brass
      light: "#e7cc83",
      dark: "#a68232",
      contrastText: "#0b0c0e",
    },
    secondary: {
      main: "#4fd1c5", // Slate Teal
      light: "#81e6d9",
      dark: "#2c7a7b",
      contrastText: "#0b0c0e",
    },
    success: {
      main: "#34d399",
    },
    warning: {
      main: "#f59e0b",
    },
    error: {
      main: "#f87171",
    },
    info: {
      main: "#60a5fa",
    },
    divider: "rgba(255, 255, 255, 0.08)",
    background: {
      default: "#0b0c0e",
      paper: "#121418",
    },
    text: {
      primary: "#f4f4f5",
      secondary: "#a1a1aa",
      disabled: "#636670",
    },
  },
  typography: {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    h1: {
      fontFamily: "'Outfit', sans-serif",
      fontWeight: 800,
      letterSpacing: "-0.025em",
    },
    h2: {
      fontFamily: "'Outfit', sans-serif",
      fontWeight: 700,
      letterSpacing: "-0.02em",
    },
    h3: {
      fontFamily: "'Outfit', sans-serif",
      fontWeight: 700,
      letterSpacing: "-0.02em",
    },
    h4: {
      fontFamily: "'Outfit', sans-serif",
      fontWeight: 700,
      letterSpacing: "-0.015em",
    },
    h5: {
      fontFamily: "'Outfit', sans-serif",
      fontWeight: 600,
      letterSpacing: "-0.01em",
    },
    h6: {
      fontFamily: "'Outfit', sans-serif",
      fontWeight: 600,
    },
    button: {
      fontWeight: 600,
      textTransform: "none",
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: "#0b0c0e",
          color: "#f4f4f5",
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: "rgba(11, 12, 14, 0.84)",
          backdropFilter: "blur(16px)",
          borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
          boxShadow: "none",
          backgroundImage: "none",
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          background: "#121418",
          backgroundImage: "none",
          border: "1px solid rgba(255, 255, 255, 0.08)",
          boxShadow:
            "inset 0 1px 0 rgba(255, 255, 255, 0.03), 0 4px 24px rgba(0, 0, 0, 0.28)",
          transition: "border-color 0.2s ease, box-shadow 0.2s ease",
        },
      },
    },
    MuiAccordion: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          background: "#121418",
          border: "1px solid rgba(255, 255, 255, 0.08)",
          borderRadius: 14,
          boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.03)",
          "&:before": {
            display: "none",
          },
          "&:first-of-type": {
            borderTopLeftRadius: 14,
            borderTopRightRadius: 14,
          },
          "&:last-of-type": {
            borderBottomLeftRadius: 14,
            borderBottomRightRadius: 14,
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          padding: "8px 18px",
          fontWeight: 600,
          transition:
            "background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, transform 0.15s ease",
        },
        sizeSmall: {
          padding: "5px 12px",
          borderRadius: 8,
        },
        containedPrimary: {
          background: "linear-gradient(180deg, #e2c478 0%, #c89f43 100%)",
          color: "#0b0c0e",
          boxShadow:
            "0 1px 2px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.28)",
          "&:hover": {
            background: "linear-gradient(180deg, #ebd18e 0%, #d4af57 100%)",
            boxShadow:
              "0 4px 14px rgba(212, 175, 87, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.35)",
          },
        },
        outlined: {
          borderColor: "rgba(255, 255, 255, 0.14)",
          color: "#f4f4f5",
          "&:hover": {
            borderColor: "rgba(212, 175, 87, 0.55)",
            background: "rgba(212, 175, 87, 0.08)",
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: "rgba(0, 0, 0, 0.24)",
          transition: "border-color 0.2s ease, box-shadow 0.2s ease",
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "rgba(255, 255, 255, 0.12)",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "rgba(255, 255, 255, 0.24)",
          },
          "&.Mui-focused": {
            boxShadow: "0 0 0 3px rgba(212, 175, 87, 0.14)",
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: "#d4af57",
              borderWidth: "1px",
            },
          },
        },
        input: {
          fontVariantNumeric: "tabular-nums",
        },
      },
    },
    MuiSlider: {
      styleOverrides: {
        root: {
          height: 4,
        },
        rail: {
          opacity: 1,
          backgroundColor: "rgba(255, 255, 255, 0.12)",
        },
        track: {
          border: "none",
        },
        thumb: {
          width: 16,
          height: 16,
          backgroundColor: "#e7cc83",
          border: "2px solid #0b0c0e",
          boxShadow: "0 0 0 2px rgba(212, 175, 87, 0.3)",
          "&:hover, &.Mui-focusVisible": {
            boxShadow: "0 0 0 6px rgba(212, 175, 87, 0.2)",
          },
        },
      },
    },
    MuiSwitch: {
      styleOverrides: {
        track: {
          backgroundColor: "rgba(255, 255, 255, 0.2)",
          opacity: 1,
        },
        switchBase: {
          "&.Mui-checked + .MuiSwitch-track": {
            backgroundColor: "rgba(212, 175, 87, 0.45)",
            opacity: 1,
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 600,
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          height: 2,
          borderRadius: 2,
          backgroundColor: "#d4af57",
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          fontWeight: 500,
          color: "#a1a1aa",
          transition: "color 0.2s ease, background-color 0.2s ease",
          "&:hover": {
            color: "#f4f4f5",
          },
          "&.Mui-selected": {
            color: "#f4f4f5",
            fontWeight: 600,
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
          fontVariantNumeric: "tabular-nums",
        },
        head: {
          backgroundColor: "#181b21",
          fontWeight: 700,
          fontSize: "0.72rem",
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          color: "#a1a1aa",
          borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          "tbody &:hover": {
            backgroundColor: "rgba(255, 255, 255, 0.025)",
          },
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          background: "#181b21",
          border: "1px solid rgba(255, 255, 255, 0.1)",
          borderRadius: 12,
          boxShadow: "0 16px 40px rgba(0, 0, 0, 0.5)",
        },
      },
    },
    MuiPopover: {
      styleOverrides: {
        paper: {
          background: "#181b21",
          border: "1px solid rgba(255, 255, 255, 0.1)",
          borderRadius: 12,
          boxShadow: "0 16px 40px rgba(0, 0, 0, 0.5)",
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: "#181b21",
          border: "1px solid rgba(255, 255, 255, 0.12)",
          color: "#f4f4f5",
          fontSize: "0.78rem",
          borderRadius: 8,
          boxShadow: "0 8px 24px rgba(0, 0, 0, 0.45)",
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          border: "1px solid rgba(255, 255, 255, 0.08)",
        },
      },
    },
  },
});

export default theme;
