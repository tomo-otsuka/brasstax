// Modern color palette for the tax chart
// Uses a harmonious, accessible color scheme

export const CHART_COLORS = {
  "Federal Income Tax": "96, 165, 250", // blue-400
  "Social Security Tax": "34, 197, 94", // green-500
};

/**
 * Fills for the Marriage Penalty chart's stacked taxes. Chosen so that any two
 * taxes that can touch in the stack stay distinct on the dark surface, with
 * color vision deficiency too.
 */
export const TAX_LAYER_COLORS = {
  "Federal Income Tax": "#2a89ef", // blue
  "LTCG Tax": "#d28e05", // brass
  "Alternative Minimum Tax": "#9ad0f5", // pale blue
  "Additional Medicare Tax": "#e63a9f", // magenta
  NIIT: "#eb5e75", // red
  "Medicare Tax": "#e3791a", // orange
  "Social Security Tax": "#857ffd", // violet
  "State Income Tax": "#00a095", // teal
  "State Payroll Tax": "#c2185b", // crimson
  "City Income Tax": "#e8d34a", // pale yellow
};

/** Fills for the Tax Rate Explorer's groups of taxes. */
export const TAX_GROUP_COLORS = {
  federal: "#2a89ef", // blue
  payroll: "#e3791a", // orange
  gains: "#c264d6", // violet
  state: "#00a095", // teal
};
