import React from "react";
import { Box, Button } from "@mui/material";
import { Share } from "@mui/icons-material";

/**
 * Shared clipboard-copy button that gracefully handles unavailable/denied clipboard APIs.
 * Phones show only the icon, to leave room for the page title beside it, unless
 * `iconOnlyOnPhones` is false.
 */
export function ShareButton({
  getUrl = () => window.location.href,
  onCopy,
  variant = "outlined",
  label = "Share",
  size,
  iconOnlyOnPhones = true,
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
      aria-label={label}
      onClick={handleClick}
      size={size}
      sx={[
        iconOnlyOnPhones && {
          minWidth: { xs: 44, sm: 64 },
          px: { xs: 1, sm: 2 },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Share fontSize="small" />
      <Box
        component="span"
        sx={{
          display: { xs: iconOnlyOnPhones ? "none" : "inline", sm: "inline" },
          ml: 1,
        }}
      >
        {label}
      </Box>
    </Button>
  );
}
