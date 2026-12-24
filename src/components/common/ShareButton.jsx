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
    // Without clipboard access, show the link so it can be copied by hand.
    const showLink = () =>
      window.prompt("Copy this link to share your numbers:", url);
    const writePromise = navigator.clipboard?.writeText?.(url);
    if (writePromise) {
      writePromise.then(() => onCopy?.(), showLink);
    } else {
      showLink();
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
