import React from "react";
import { Card, CardContent, Box, Typography, Divider } from "@mui/material";

export function InputSection({ title, icon, children, sx }) {
  return (
    <Card component="section" sx={sx}>
      <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2 }}>
          {icon && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 30,
                height: 30,
                borderRadius: 1.5,
                bgcolor: "rgba(212, 175, 87, 0.1)",
                border: "1px solid rgba(212, 175, 87, 0.22)",
                color: "primary.main",
                flexShrink: 0,
              }}
            >
              {React.cloneElement(icon, { fontSize: "small" })}
            </Box>
          )}
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            {title}
          </Typography>
        </Box>
        <Divider sx={{ mb: 2.5 }} />
        {children}
      </CardContent>
    </Card>
  );
}
