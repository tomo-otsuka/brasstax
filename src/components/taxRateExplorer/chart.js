import { CHART_COLORS } from "../../constants/colors";
import { DARK_CHART_THEME } from "../../utils/chartConfig";
import { CITY_TAX_LABELS } from "../../data/cityTaxData";

const colorFor = (name) =>
  CHART_COLORS[name] ||
  CHART_COLORS[
    CITY_TAX_LABELS.has(name) ? "City Income Tax" : "State Income Tax"
  ];

/**
 * Stacked bars of each tax's marginal rate plus a line for the effective
 * rate, from the series returned by `marginalRateSeries`.
 */
export function buildRateChartData({
  labels,
  effectiveRates,
  marginalRatesByTax,
}) {
  const datasets = Object.entries(marginalRatesByTax).map(([name, data]) => {
    const color = colorFor(name);
    return {
      type: "bar",
      label: name,
      backgroundColor: `rgba(${color}, 0.7)`,
      borderColor: `rgba(${color}, 1)`,
      borderWidth: 0,
      borderRadius: 2,
      pointRadius: 0,
      yAxisID: "y",
      xAxisID: "x",
      data,
      stack: "tax-layers",
      barPercentage: 1.0,
      categoryPercentage: 1.0,
      order: 1,
    };
  });

  datasets.push({
    type: "line",
    label: "Effective Tax Rate",
    yAxisID: "y",
    xAxisID: "x",
    data: effectiveRates,
    borderColor: "rgba(255, 255, 255, 1)",
    backgroundColor: (context) => {
      const chart = context.chart;
      const { ctx, chartArea } = chart;
      if (!chartArea) return "rgba(255, 255, 255, 0.1)";
      const gradient = ctx.createLinearGradient(
        0,
        chartArea.bottom,
        0,
        chartArea.top,
      );
      gradient.addColorStop(0, "rgba(255, 255, 255, 0)");
      gradient.addColorStop(1, "rgba(255, 255, 255, 0.15)");
      return gradient;
    },
    fill: "origin",
    borderDash: [],
    borderWidth: 3,
    pointRadius: 0,
    pointHitRadius: 10,
    pointHoverRadius: 0,
    pointHoverBackgroundColor: "transparent",
    tension: 0.4,
    spanGaps: true,
    stack: "line-layer",
    order: 0,
  });

  return { labels, datasets };
}

export const RATE_CHART_OPTIONS = {
  responsive: true,
  maintainAspectRatio: true,
  aspectRatio: 2,
  interaction: {
    mode: "index",
    intersect: false,
  },
  elements: {
    point: {
      radius: 0,
    },
    line: {
      borderWidth: 3,
    },
  },
  scales: {
    y: {
      type: "linear",
      position: "left",
      min: 0,
      max: 0.6,
      title: {
        display: true,
        text: "Tax Rate",
        color: DARK_CHART_THEME.textColor,
        font: { size: 14, weight: "500" },
      },
      ticks: {
        color: DARK_CHART_THEME.tickColor,
        callback: (value) => `${(value * 100).toFixed(0)}%`,
      },
      grid: {
        color: DARK_CHART_THEME.gridColor,
      },
      stacked: true,
    },
    x: {
      type: "category",
      title: {
        display: true,
        text: "Income",
        color: DARK_CHART_THEME.textColor,
        font: { size: 14, weight: "500" },
      },
      ticks: {
        color: DARK_CHART_THEME.tickColor,
        callback: function (value) {
          const label = Number(this.getLabelForValue(value));
          return label >= 1000000
            ? `$${(label / 1000000).toFixed(1)}M`
            : `$${(label / 1000).toFixed(0)}k`;
        },
        maxTicksLimit: 10,
      },
      grid: {
        color: "rgba(255, 255, 255, 0.05)",
      },
      stacked: true,
      offset: false,
    },
  },
  plugins: {
    title: {
      display: true,
      text: "Marginal and Effective Tax Rates",
      color: DARK_CHART_THEME.titleColor,
      font: { size: 18, weight: "600" },
      padding: { bottom: 20 },
    },
    legend: {
      labels: {
        color: DARK_CHART_THEME.textColor,
        usePointStyle: true,
        padding: 20,
      },
    },
    tooltip: {
      backgroundColor: DARK_CHART_THEME.tooltipBg,
      titleColor: "#fff",
      bodyColor: DARK_CHART_THEME.textColor,
      borderColor: DARK_CHART_THEME.tooltipBorder,
      borderWidth: 1,
      cornerRadius: 8,
      padding: 12,
      callbacks: {
        label: (context) => {
          const value = context.parsed.y;
          return `${context.dataset.label}: ${(value * 100).toFixed(1)}%`;
        },
      },
    },
  },
};
