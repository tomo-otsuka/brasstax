import { buildRateChartData, buildRateChartOptions } from "./chart";

const OPTIONS = buildRateChartOptions({
  marker: { income: 85000, rate: 0.4 },
  jumps: [{ income: 85500, amount: 332, rate: 0.4 }],
  incomeName: "wages",
  axisTitle: "Wages",
});

describe("buildRateChartData", () => {
  const { labels, datasets } = buildRateChartData({
    incomes: [0, 10000, 20000],
    averageRates: [0, 0.1, 0.11],
    groupRates: [
      [0.1, 0.12, 0.12],
      [0, 0, 0],
      [0.01, 0.02, 0.02],
    ],
    groups: [
      { label: "Federal income", color: "blue" },
      { label: "Payroll", color: "orange" },
      { label: "Ohio income", color: "teal" },
    ],
  });

  test("stacks the groups that apply under an average-rate line", () => {
    expect(labels).toEqual([0, 10000, 20000]);
    expect(
      datasets.map((d) => [d.label, d.backgroundColor, d.fill, d.stack]),
    ).toEqual([
      ["Federal income", "blue", "origin", "tax-layers"],
      ["Ohio income", "teal", "-1", "tax-layers"],
      ["Average rate", "#fff", false, "line-layer"],
    ]);
    expect(datasets[1].data).toEqual([0.01, 0.02, 0.02]);
  });
});

test("a group that lowers tax is drawn as zero but keeps its rate", () => {
  const { datasets } = buildRateChartData({
    incomes: [0, 10000],
    averageRates: [0, 0],
    groupRates: [[-0.001, -0.001]],
    groups: [{ label: "Missouri income", color: "teal" }],
  });
  expect(datasets[0].data).toEqual([0, 0]);

  const { callbacks, filter } = OPTIONS.plugins.tooltip;
  const item = { dataset: datasets[0], dataIndex: 0, parsed: { y: 0 } };
  expect(filter(item)).toBe(true);
  expect(callbacks.label(item)).toBe("Missouri income: -0.1%");
});

describe("buildRateChartOptions", () => {
  test("fills its container instead of shrinking with phone widths", () => {
    expect(OPTIONS.maintainAspectRatio).toBe(false);
  });

  test("formats rate ticks as percentages", () => {
    expect(OPTIONS.scales.y.ticks.callback(0.35)).toBe("35%");
  });

  test("cuts off extreme rates so they don't flatten the others", () => {
    const limited = (max) => {
      const axis = { max };
      OPTIONS.scales.y.afterDataLimits(axis);
      return axis.max;
    };
    expect(limited(0.45)).toBe(0.45);
    expect(limited(1.7)).toBe(0.7);
  });

  test.each([
    [0, "$0"],
    [500, "$500"],
    [2500, "$2.5k"],
    [85000, "$85k"],
    [2500000, "$2.5M"],
  ])("formats an income tick of %p as %s", (income, text) => {
    expect(OPTIONS.scales.x.ticks.callback(income)).toBe(text);
  });

  test("labels only round incomes on the x axis", () => {
    const axis = {
      ticks: [0, 20000, 40000, 47000].map((value) => ({ value })),
    };
    OPTIONS.scales.x.afterBuildTicks(axis);
    expect(axis.ticks.map((t) => t.value)).toEqual([0, 20000, 40000]);
  });

  test("tooltip names the income and totals the next-dollar rates", () => {
    const { callbacks } = OPTIONS.plugins.tooltip;
    // One pixel per $100
    const chart = { scales: { x: { getPixelForValue: (v) => v / 100 } } };
    const item = (label, y, x = 85000) => ({
      chart,
      dataset: { label },
      parsed: { x, y },
    });
    const items = [
      item("Average rate", 0.2),
      item("Ohio income", 0.093),
      item("Federal income", 0.22),
    ];
    expect(callbacks.title(items)).toBe("At $85,000 of wages");
    expect(callbacks.label(items[1])).toBe("Ohio income: 9.3%");
    expect(callbacks.footer(items)).toEqual([
      "Tax on the next dollar: 31.3%",
      "One-time jump at $85,500: $332",
    ]);
    // Too far from the jump
    expect(callbacks.footer([item("Payroll", 0.1, 80000)])).toEqual([
      "Tax on the next dollar: 10.0%",
    ]);
  });
});
