import React from "react";
import { Button } from "@mui/material";
import { Share } from "@mui/icons-material";

/**
 * Shared clipboard-copy button that gracefully handles unavailable/denied clipboard APIs.
 */
export function ShareButton({
  getUrl = () => window.location.href,
  onCopy,
  variant = "outlined",
  label = "Share",
  size,
  sx,
}) {
  const handleClick = () => {
    const url = typeof getUrl === "function" ? getUrl() : window.location.href;
    const writePromise = navigator.clipboard?.writeText?.(url);
    if (writePromise && typeof writePromise.then === "function") {
      writePromise.then(() => onCopy?.()).catch(() => {});
    } else if (onCopy) {
      onCopy();
    }
  };

  return (
    <Button
      variant={variant}
      startIcon={<Share />}
      onClick={handleClick}
      size={size}
      sx={sx}
    >
      {label}
    </Button>
  );
}
