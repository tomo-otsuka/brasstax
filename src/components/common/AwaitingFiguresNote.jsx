import React from "react";
import { Alert } from "@mui/material";
import { JurisdictionNameToEnum } from "../../constants";
import { STATES_AWAITING_FIGURES } from "../../data/stateTaxData2027";

/** Says which of `states` still use some amounts from the year before. */
export const AwaitingFiguresNote = ({ states, taxYear, sx }) => {
  const names = [...new Set(states)]
    .filter((state) => STATES_AWAITING_FIGURES[taxYear].has(state))
    .map((state) => JurisdictionNameToEnum[state].readable);
  if (names.length === 0) return null;
  return (
    <Alert severity="info" sx={sx}>
      {names.join(" and ")} hadn't published all{" "}
      {names.length > 1 ? "their" : "its"} {taxYear} amounts as of December{" "}
      {taxYear - 1}, so some of the numbers here use {taxYear - 1} ones.
    </Alert>
  );
};
