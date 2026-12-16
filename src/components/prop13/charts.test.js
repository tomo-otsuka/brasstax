import { SAVINGS_CHART_OPTIONS, buildSavingsChartData } from "./charts";

describe("Prop 13 savings chart", () => {
  test("plots actual vs fair-tax cumulative series", () => {
    const data = buildSavingsChartData({
      labels: [2020, 2021],
      actualCumulative: [1, 2],
      fairTaxCumulative: [3, 4],
    });
    expect(data.labels).toEqual([2020, 2021]);
    expect(data.datasets.map((d) => d.data)).toEqual([
      [1, 2],
      [3, 4],
    ]);
  });

  test("formats tooltips and ticks as currency", () => {
    const { plugins, scales } = SAVINGS_CHART_OPTIONS;
    expect(
      plugins.tooltip.callbacks.label({
        dataset: { label: "Tax" },
        parsed: { y: 1234 },
      }),
    ).toBe("Tax: $1,234");
    expect(scales.y.ticks.callback(2500000)).toBe("$2.5M");
  });
});
