import { RATE_CHART_OPTIONS, buildRateChartData } from "./chart";

describe("buildRateChartData", () => {
  const data = buildRateChartData({
    labels: [0, 10000, 20000],
    effectiveRates: [0, 0.1, 0.11],
    marginalRatesByTax: {
      "Federal Income Tax": [0, 0.1, 0.12],
      NIIT: [0, 0, 0],
      "Some Unknown Tax": [0, 0.01, 0.01],
    },
  });

  test("stacks the taxes that apply under an effective-rate line", () => {
    expect(data.labels).toEqual([0, 10000, 20000]);
    expect(data.datasets.map((d) => [d.label, d.fill, d.stack])).toEqual([
      ["Federal Income Tax", "origin", "tax-layers"],
      ["Some Unknown Tax", "-1", "tax-layers"],
      ["Effective Tax Rate", false, "line-layer"],
    ]);
  });

  test("starts every line at the rate of the first step", () => {
    expect(data.datasets[0].data).toEqual([0.1, 0.1, 0.12]);
    expect(data.datasets[2].data).toEqual([0.1, 0.1, 0.11]);
  });

  test("handles zero income", () => {
    const { datasets } = buildRateChartData({
      labels: [0],
      effectiveRates: [0],
      marginalRatesByTax: { "Federal Income Tax": [0] },
    });
    expect(datasets.map((d) => [d.label, d.data])).toEqual([
      ["Effective Tax Rate", [0]],
    ]);
  });

  test("falls back to the state color for taxes without their own", () => {
    const stateColor = buildRateChartData({
      labels: [0, 1],
      effectiveRates: [0, 0.1],
      marginalRatesByTax: { "State Income Tax": [0, 0.1] },
    }).datasets[0].backgroundColor;
    expect(data.datasets[1].backgroundColor).toBe(stateColor);
  });
});

describe("state and city layers", () => {
  test("are each colored differently", () => {
    const { datasets } = buildRateChartData({
      labels: [0, 1],
      effectiveRates: [0, 0.1],
      marginalRatesByTax: {
        "New York Income Tax": [0, 0.06],
        "New York Payroll Tax": [0, 0.01],
        "New York City Tax": [0, 0.04],
      },
    });
    const colors = datasets.slice(0, 3).map((d) => d.backgroundColor);
    expect(new Set(colors).size).toBe(3);
  });
});

describe("RATE_CHART_OPTIONS", () => {
  test("fills its container instead of shrinking with phone widths", () => {
    expect(RATE_CHART_OPTIONS.maintainAspectRatio).toBe(false);
  });

  test("formats rate ticks as percentages", () => {
    expect(RATE_CHART_OPTIONS.scales.y.ticks.callback(0.35)).toBe("35%");
  });

  test.each([
    [0, "$0"],
    [500, "$500"],
    [2500, "$2.5k"],
    [85000, "$85k"],
    [2500000, "$2.5M"],
  ])("formats an income tick of %p as %s", (income, text) => {
    expect(RATE_CHART_OPTIONS.scales.x.ticks.callback(income)).toBe(text);
  });

  test("labels only round incomes on the x axis", () => {
    const axis = {
      ticks: [0, 20000, 40000, 47000].map((value) => ({ value })),
    };
    RATE_CHART_OPTIONS.scales.x.afterBuildTicks(axis);
    expect(axis.ticks.map((t) => t.value)).toEqual([0, 20000, 40000]);
  });

  test("tooltip names the income and totals the marginal rates", () => {
    const { callbacks } = RATE_CHART_OPTIONS.plugins.tooltip;
    const item = (label, y) => ({
      dataset: { label },
      parsed: { x: 85000, y },
    });
    const items = [
      item("Effective Tax Rate", 0.2),
      item("State Income Tax", 0.093),
      item("Federal Income Tax", 0.22),
    ];
    expect(callbacks.title(items)).toBe("At $85,000 income");
    expect(callbacks.label(items[1])).toBe("State Income Tax: 9.3%");
    expect(callbacks.footer(items)).toBe("Total marginal rate: 31.3%");
  });
});
