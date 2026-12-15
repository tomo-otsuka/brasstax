import { INDEX_BENCHMARKS } from "../../data/ipoConfigs";

// Shared chart color palette aligned with theme
export const IPO_CHART_COLORS = {
  teal: {
    border: "#2dd4bf",
    bg: "rgba(45, 212, 191, 0.15)",
  },
  indigo: {
    border: "#60a5fa",
    bg: "rgba(96, 165, 250, 0.15)",
  },
  purple: {
    border: "#d4af57",
    bg: "rgba(212, 175, 87, 0.15)",
  },
  emerald: {
    border: "#10b981",
    bg: "rgba(16, 185, 129, 0.15)",
  },
  amber: {
    border: "#f59e0b",
    bg: "rgba(245, 158, 11, 0.15)",
  },
};

const TEXT_COLOR = "rgba(255, 255, 255, 0.7)";
const GRID_COLOR = "rgba(255, 255, 255, 0.06)";

/**
 * Per-point styling that hides every point except the selected day, which is
 * drawn as a larger dot with a white ring.
 */
export function getPointSettings(length, color, selectedIndex) {
  const radii = new Array(length).fill(0);
  const hoverRadii = new Array(length).fill(5);
  const bgColors = new Array(length).fill(color);
  const borderColors = new Array(length).fill(color);
  const borderWidths = new Array(length).fill(0);

  if (selectedIndex >= 0 && selectedIndex < length) {
    radii[selectedIndex] = 6;
    hoverRadii[selectedIndex] = 8;
    bgColors[selectedIndex] = color;
    borderColors[selectedIndex] = "#ffffff";
    borderWidths[selectedIndex] = 2;
  }

  return {
    pointRadius: radii,
    pointHoverRadius: hoverRadii,
    pointBackgroundColor: bgColors,
    pointBorderColor: borderColors,
    pointBorderWidth: borderWidths,
    pointHoverBackgroundColor: color,
  };
}

const xDateScale = () => ({
  title: { display: true, text: "Date", color: TEXT_COLOR },
  ticks: { maxTicksLimit: 10, color: TEXT_COLOR },
  grid: { color: GRID_COLOR },
});

// Options shared by both timeline charts: dark tooltip, today/selected-day
// plugins, and click-to-select-day.
function timelineChartOptions({
  title,
  tooltipLabel,
  scales,
  dateCount,
  todayIndex,
  selectedIndex,
  onSelectDay,
}) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: "index",
      intersect: false,
    },
    onClick: (event, elements) => {
      if (elements && elements.length > 0) {
        onSelectDay(elements[0].index);
      }
    },
    plugins: {
      legend: {
        position: "top",
        labels: { color: TEXT_COLOR, usePointStyle: true, padding: 16 },
      },
      title: {
        display: true,
        text: title,
        font: { size: 16, weight: 600 },
        color: "#ffffff",
        padding: { bottom: 16 },
      },
      tooltip: {
        backgroundColor: "rgba(15, 15, 20, 0.9)",
        borderColor: "rgba(255, 255, 255, 0.1)",
        borderWidth: 1,
        titleColor: "#fff",
        bodyColor: "rgba(255, 255, 255, 0.8)",
        cornerRadius: 8,
        padding: 12,
        callbacks: { label: tooltipLabel },
      },
      pastShading: {
        index: todayIndex,
        maxIndex: Math.max(0, dateCount - 1),
      },
      todayLine: { index: todayIndex },
      verticalLine: { index: selectedIndex },
    },
    scales,
  };
}

/**
 * Public float (%) over time, with actual closing prices on a second axis
 * once the stock is trading.
 */
export function buildFloatChart({
  config,
  chartData,
  hasActuals,
  todayIndex,
  selectedIndex,
  onSelectDay,
}) {
  const { teal } = IPO_CHART_COLORS;
  const datasets = [
    {
      label: `${config.ticker} Estimated Public Float (%)`,
      data: chartData.floatValues,
      borderColor: teal.border,
      backgroundColor: teal.bg,
      tension: 0.1,
      fill: true,
      stepped: true,
      ...getPointSettings(
        chartData.floatValues.length,
        teal.border,
        selectedIndex,
      ),
      borderWidth: 2,
      yAxisID: "y",
    },
  ];

  if (hasActuals) {
    datasets.push({
      label: `${config.ticker} Actual Close ($)`,
      data: chartData.actualPrices,
      borderColor: "#f8fafc",
      backgroundColor: "rgba(248, 250, 252, 0.08)",
      tension: 0.1,
      fill: false,
      spanGaps: false,
      pointRadius: 0,
      pointHoverRadius: 4,
      borderWidth: 2,
      yAxisID: "y1",
    });
  }

  const options = timelineChartOptions({
    title: `${config.ticker} Float: Actual to Date, Projected Forward`,
    tooltipLabel: (context) => {
      if (context.parsed.y == null) return null;
      return context.dataset.yAxisID === "y1"
        ? `Actual Close: $${context.parsed.y.toFixed(2)}`
        : `Float: ${context.parsed.y}%`;
    },
    scales: {
      y: {
        position: hasActuals ? "right" : "left",
        beginAtZero: true,
        max: 100,
        title: {
          display: true,
          text: "Public Float (%)",
          color: TEXT_COLOR,
        },
        ticks: { color: TEXT_COLOR },
        grid: hasActuals ? { drawOnChartArea: false } : { color: GRID_COLOR },
      },
      ...(hasActuals
        ? {
            y1: {
              position: "left",
              beginAtZero: true,
              title: {
                display: true,
                text: `${config.ticker} Price ($)`,
                color: TEXT_COLOR,
              },
              ticks: { color: TEXT_COLOR },
              grid: { color: GRID_COLOR },
            },
          }
        : {}),
      x: xDateScale(),
    },
    dateCount: chartData.dates.length,
    todayIndex,
    selectedIndex,
    onSelectDay,
  });

  return { data: { labels: chartData.dates, datasets }, options };
}

/**
 * Each index benchmark's simulated weight (%) over time.
 */
export function buildEtfWeightChart({
  config,
  chartData,
  todayIndex,
  selectedIndex,
  onSelectDay,
}) {
  const data = {
    labels: chartData.dates,
    datasets: INDEX_BENCHMARKS.map((benchmark) => {
      const series = chartData.weightsByBenchmark[benchmark.id];
      const palette = IPO_CHART_COLORS[benchmark.colorKey];
      return {
        label: benchmark.chartLabel,
        data: series,
        borderColor: palette.border,
        backgroundColor: palette.bg,
        tension: 0.1,
        fill: true,
        stepped: true,
        ...getPointSettings(series.length, palette.border, selectedIndex),
        borderWidth: 2,
      };
    }),
  };

  const options = timelineChartOptions({
    title: `${config.ticker} ETF Inclusion Weights Over Time`,
    tooltipLabel: (context) =>
      `${context.dataset.label.replace(" (%)", "")}: ${context.parsed.y.toFixed(3)}%`,
    scales: {
      y: {
        beginAtZero: true,
        title: { display: true, text: "Weight (%)", color: TEXT_COLOR },
        ticks: { color: TEXT_COLOR },
        grid: { color: GRID_COLOR },
      },
      x: xDateScale(),
    },
    dateCount: chartData.dates.length,
    todayIndex,
    selectedIndex,
    onSelectDay,
  });

  return { data, options };
}

/**
 * Event timeline with a "today" marker inserted before the first future
 * event (or at the end when every event is past).
 */
export function buildTimelineItems(events, todayStr) {
  const items = [];
  let todayInserted = false;
  events.forEach((event) => {
    if (!todayInserted && event.date > todayStr) {
      items.push({ isToday: true, date: todayStr });
      todayInserted = true;
    }
    items.push({ ...event, isPast: event.date <= todayStr });
  });
  if (!todayInserted) {
    items.push({ isToday: true, date: todayStr });
  }
  return items;
}
