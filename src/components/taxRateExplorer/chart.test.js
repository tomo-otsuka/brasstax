import { RATE_CHART_OPTIONS, buildRateChartData } from "./chart";

describe("buildRateChartData", () => {
  const data = buildRateChartData({
    labels: [10000, 20000],
    effectiveRates: [0.1, 0.12],
    marginalRatesByTax: {
      "Federal Income Tax": [0.1, 0.12],
      "Some Unknown Tax": [0.01, 0.01],
    },
  });

  test("stacks one bar dataset per tax under an effective-rate line", () => {
    expect(data.labels).toEqual([10000, 20000]);
    expect(data.datasets.map((d) => [d.type, d.label])).toEqual([
      ["bar", "Federal Income Tax"],
      ["bar", "Some Unknown Tax"],
      ["line", "Effective Tax Rate"],
    ]);
    expect(data.datasets[2].data).toEqual([0.1, 0.12]);
  });

  test("falls back to the state color for taxes without their own", () => {
    const stateColor = buildRateChartData({
      labels: [],
      effectiveRates: [],
      marginalRatesByTax: { "State Income Tax": [] },
    }).datasets[0].backgroundColor;
    expect(data.datasets[1].backgroundColor).toBe(stateColor);
  });

  test("uses a flat fill until the chart area is known", () => {
    const fill = data.datasets[2].backgroundColor;
    expect(fill({ chart: { ctx: {} } })).toBe("rgba(255, 255, 255, 0.1)");
  });
});

describe("city tax layer", () => {
  test("is colored differently from the state's", () => {
    const { datasets } = buildRateChartData({
      labels: [0],
      effectiveRates: [0],
      marginalRatesByTax: {
        "New York Income Tax": [0],
        "New York City Tax": [0],
      },
    });
    expect(datasets[0].backgroundColor).not.toBe(datasets[1].backgroundColor);
  });
});

describe("RATE_CHART_OPTIONS", () => {
  test("formats rate ticks and tooltips as percentages", () => {
    expect(RATE_CHART_OPTIONS.scales.y.ticks.callback(0.35)).toBe("35%");
    expect(
      RATE_CHART_OPTIONS.plugins.tooltip.callbacks.label({
        dataset: { label: "Federal" },
        parsed: { y: 0.2345 },
      }),
    ).toBe("Federal: 23.4%");
  });

  test("formats income ticks in thousands or millions", () => {
    const tick = (income) =>
      RATE_CHART_OPTIONS.scales.x.ticks.callback.call(
        { getLabelForValue: () => income },
        0,
      );
    expect(tick(85000)).toBe("$85k");
    expect(tick(2500000)).toBe("$2.5M");
  });
});
