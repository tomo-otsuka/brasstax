import React from "react";
import { Box, Button, Card, CardContent, Typography } from "@mui/material";
import { ErrorOutline, Home, Refresh } from "@mui/icons-material";

/**
 * Route-aware React error boundary that displays a recovery UI instead of a blank screen.
 */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, error: null });
    }
  }

  componentDidCatch(error, errorInfo) {
    if (process.env.NODE_ENV !== "production") {
      console.error("ErrorBoundary caught an error:", error, errorInfo);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  handleGoHome = () => {
    this.handleReset();
    if (this.props.onGoHome) {
      this.props.onGoHome();
    } else {
      window.location.hash = "#/";
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <Box sx={{ py: 6, px: 2, maxWidth: 560, mx: "auto" }}>
          <Card
            variant="outlined"
            sx={{
              borderColor: "rgba(248, 113, 113, 0.3)",
              background:
                "radial-gradient(ellipse 80% 40% at 50% 0%, rgba(248, 113, 113, 0.08), transparent 70%), #121418",
            }}
          >
            <CardContent sx={{ textAlign: "center", p: 4 }}>
              <ErrorOutline sx={{ fontSize: 48, color: "error.main", mb: 2 }} />
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 700 }}>
                Something went wrong
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                This tool encountered an unexpected error while rendering. You
                can retry or return to the home page.
              </Typography>
              {this.state.error?.message && (
                <Typography
                  variant="caption"
                  color="text.disabled"
                  sx={{ display: "block", mb: 3, wordBreak: "break-word" }}
                >
                  {this.state.error.message}
                </Typography>
              )}
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  gap: 2,
                  flexWrap: "wrap",
                }}
              >
                <Button
                  variant="contained"
                  startIcon={<Refresh />}
                  onClick={this.handleReset}
                >
                  Try Again
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<Home />}
                  onClick={this.handleGoHome}
                >
                  Return Home
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Box>
      );
    }

    return this.props.children;
  }
}
