import {
  buildEtfWeightChart,
  buildFloatChart,
  buildTimelineItems,
  getPointSettings,
} from "./charts";
import { INDEX_BENCHMARKS } from "../../data/ipoConfigs";

const config = { ticker: "TEST" };
const chartData = {
  dates: ["2026-01-01", "2026-01-02", "2026-01-03"],
  floatValues: [5, 5, 10],
  actualPrices: [100, null, 120],
  weightsByBenchmark: Object.fromEntries(
    INDEX_BENCHMARKS.map((b) => [b.id, [0, 0.1, 0.2]]),
  ),
};

describe("getPointSettings", () => {
  it("only shows the selected point", () => {
    const s = getPointSettings(3, "#123", 1);
    expect(s.pointRadius).toEqual([0, 6, 0]);
    expect(s.pointBorderColor).toEqual(["#123", "#ffffff", "#123"]);
    expect(s.pointBorderWidth).toEqual([0, 2, 0]);
  });

  it("ignores an out-of-range selection", () => {
    expect(getPointSettings(2, "#123", 5).pointRadius).toEqual([0, 0]);
  });
});

describe("buildFloatChart", () => {
  const base = { config, chartData, todayIndex: 1, selectedIndex: 2 };

  it("adds a price axis and dataset only when actuals exist", () => {
    const without = buildFloatChart({ ...base, hasActuals: false });
    expect(without.data.datasets).toHaveLength(1);
    expect(without.options.scales.y1).toBeUndefined();
    expect(without.options.scales.y.position).toBe("left");

    const withActuals = buildFloatChart({ ...base, hasActuals: true });
    expect(withActuals.data.datasets).toHaveLength(2);
    expect(withActuals.options.scales.y1.title.text).toBe("TEST Price ($)");
    expect(withActuals.options.scales.y.position).toBe("right");
  });

  it("formats tooltips per axis and passes plugin indices", () => {
    const { options } = buildFloatChart({ ...base, hasActuals: true });
    const label = options.plugins.tooltip.callbacks.label;
    expect(label({ parsed: { y: 12.5 }, dataset: { yAxisID: "y1" } })).toBe(
      "Actual Close: $12.50",
    );
    expect(label({ parsed: { y: 40 }, dataset: { yAxisID: "y" } })).toBe(
      "Float: 40%",
    );
    expect(label({ parsed: { y: null }, dataset: {} })).toBeNull();
    expect(options.plugins.pastShading).toEqual({ index: 1, maxIndex: 2 });
    expect(options.plugins.verticalLine).toEqual({ index: 2 });
  });

  it("selects the clicked day", () => {
    const onSelectDay = jest.fn();
    const { options } = buildFloatChart({
      ...base,
      hasActuals: false,
      onSelectDay,
    });
    options.onClick(null, []);
    options.onClick(null, [{ index: 2 }]);
    expect(onSelectDay).toHaveBeenCalledTimes(1);
    expect(onSelectDay).toHaveBeenCalledWith(2);
  });
});

describe("buildEtfWeightChart", () => {
  it("has one dataset per benchmark and a 3-decimal tooltip", () => {
    const { data, options } = buildEtfWeightChart({
      config,
      chartData,
      todayIndex: 0,
      selectedIndex: 0,
    });
    expect(data.datasets.map((d) => d.label)).toEqual(
      INDEX_BENCHMARKS.map((b) => b.chartLabel),
    );
    expect(
      options.plugins.tooltip.callbacks.label({
        parsed: { y: 0.12345 },
        dataset: { label: "QQQ (%)" },
      }),
    ).toBe("QQQ: 0.123%");
  });
});

describe("buildTimelineItems", () => {
  const events = [
    { date: "2026-01-01", label: "a" },
    { date: "2026-03-01", label: "b" },
  ];

  it("inserts today before the first future event", () => {
    const items = buildTimelineItems(events, "2026-02-01");
    expect(items.map((i) => i.label ?? "today")).toEqual(["a", "today", "b"]);
    expect(items[0].isPast).toBe(true);
    expect(items[2].isPast).toBe(false);
  });

  it("puts today last when every event is past", () => {
    const items = buildTimelineItems(events, "2026-12-01");
    expect(items.at(-1)).toEqual({ isToday: true, date: "2026-12-01" });
  });
});
