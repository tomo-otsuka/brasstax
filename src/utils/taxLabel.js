const FULL_NAMES = {
  "LTCG Tax": "Long-Term Capital Gains Tax",
  NIIT: "Net Investment Income Tax",
};

/** Name to show for a tax breakdown key, with abbreviations spelled out. */
export const taxLabel = (key) => FULL_NAMES[key] ?? key;
