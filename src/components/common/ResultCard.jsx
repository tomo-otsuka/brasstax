import React from "react";
import {
  Card,
  CardContent,
  Box,
  Typography,
  Divider,
  Tooltip,
} from "@mui/material";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";

export function ResultCard({
  title,
  value,
  valuePrefix = "$",
  valueSuffix = "",
  resultColor = "primary.main",
  icon,
  label,
  children,
  subtitle,
  tooltip,
}) {
  return (
    <Card
      component="article"
      sx={{
        position: "relative",
        overflow: "hidden",
        background:
          "radial-gradient(ellipse 80% 40% at 50% 0%, rgba(212, 175, 87, 0.08), transparent 70%), #121418",
        border: "1px solid rgba(212, 175, 87, 0.24)",
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "2px",
          background:
            "linear-gradient(90deg, transparent, rgba(212, 175, 87, 0.75), transparent)",
        },
      }}
    >
      <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 1,
            mb: 1,
          }}
        >
          {icon && React.cloneElement(icon, { sx: { color: "primary.main" } })}
          <Typography
            variant="h5"
            component="h2"
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
          >
            {title}
            {tooltip && (
              <Tooltip title={tooltip} placement="top">
                <HelpOutlineIcon
                  fontSize="small"
                  sx={{ color: "text.secondary", cursor: "help" }}
                />
              </Tooltip>
            )}
          </Typography>
        </Box>
        {subtitle && (
          <Typography
            variant="body2"
            textAlign="center"
            color="text.secondary"
            gutterBottom
            sx={{ mb: 2 }}
          >
            {subtitle}
          </Typography>
        )}
        {!subtitle && <Divider sx={{ my: 2 }} />}
        <Typography
          variant="h3"
          component="p"
          textAlign="center"
          sx={{
            color: resultColor,
            fontFamily: "'JetBrains Mono', 'Outfit', monospace",
            fontVariantNumeric: "tabular-nums",
            fontWeight: 700,
            letterSpacing: "-0.02em",
            mb: 1,
          }}
        >
          {valuePrefix}
          {typeof value === "number"
            ? value.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })
            : value}
          {valueSuffix}
        </Typography>
        {label && (
          <Typography
            variant="body2"
            textAlign="center"
            color="text.secondary"
            gutterBottom
          >
            {label}
          </Typography>
        )}
        {children}
      </CardContent>
    </Card>
  );
}
