import { TAX_LAYER_COLORS } from "../constants/colors";
import { CITY_TAX_LABELS } from "../data/cityTaxData";

/** Fill for a tax by its breakdown label, e.g. "California Income Tax". */
export const taxLayerColor = (name) => {
  if (TAX_LAYER_COLORS[name]) return TAX_LAYER_COLORS[name];
  if (CITY_TAX_LABELS.has(name)) return TAX_LAYER_COLORS["City Income Tax"];
  return TAX_LAYER_COLORS[
    name.endsWith("Payroll Tax") ? "State Payroll Tax" : "State Income Tax"
  ];
};
