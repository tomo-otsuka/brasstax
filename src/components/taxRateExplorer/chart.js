import { Tooltip } from "chart.js";
import { TAX_LAYER_COLORS } from "../../constants/colors";
import { CITY_TAX_LABELS } from "../../data/cityTaxData";
import { DARK_CHART_THEME } from "../../utils/chartConfig";
import { formatCurrency } from "../../utils/formatters";

const EFFECTIVE_RATE_LABEL = "Effective Tax Rate";
const SURFACE_COLOR = "#0f1012";

// Sit above the plot, over the legend, so the tooltip never hides the layers
// it describes (on phones it is nearly as wide as the chart).
Tooltip.positioners.abovePlot = function (elements) {
  if (!elements.length) return false;
  return { x: elements[0].element.x, y: this.chart.chartArea.top };
};

// The series' first point has no income before it to measure a rate over, so
// start each line at the rate of the first step instead of at zero.
const startAtFirstStep = (rates) =>
  rates.length > 1 ? [rates[1], ...rates.slice(1)] : rates;

/** Fill for a tax by its breakdown label, e.g. "California Income Tax". */
export const taxLayerColor = (name) => {
  if (TAX_LAYER_COLORS[name]) return TAX_LAYER_COLORS[name];
  if (CITY_TAX_LABELS.has(name)) return TAX_LAYER_COLORS["City Income Tax"];
  return TAX_LAYER_COLORS[
    name.endsWith("Payroll Tax") ? "State Payroll Tax" : "State Income Tax"
  ];
};

/**
 * Stacked, stepped areas of each tax's marginal rate plus a line for the
 * effective rate, from the series returned by `marginalRateSeries`. Taxes that
 * never apply at these incomes are left out.
 */
export function buildRateChartData({
  labels,
  effectiveRates,
  marginalRatesByTax,
}) {
  const datasets = Object.entries(marginalRatesByTax)
    .filter(([, rates]) => rates.some((rate) => rate > 0))
    .map(([name, rates], i) => ({
      label: name,
      data: startAtFirstStep(rates),
      backgroundColor: taxLayerColor(name),
      // A thin surface-colored edge separates touching layers.
      borderColor: SURFACE_COLOR,
      borderWidth: 1,
      pointStyle: "rectRounded",
      // Each rate covers the step of income that ends at its label.
      stepped: "after",
      fill: i === 0 ? "origin" : "-1",
      stack: "tax-layers",
      order: 1,
    }));

  datasets.push({
    label: EFFECTIVE_RATE_LABEL,
    data: startAtFirstStep(effectiveRates),
    borderColor: "#fff",
    backgroundColor: "#fff",
    borderWidth: 3,
    pointStyle: "line",
    fill: false,
    stack: "line-layer",
    order: 0,
  });

  return { labels, datasets };
}

const formatRate = (rate) => `${(rate * 100).toFixed(1)}%`;

const formatIncomeTick = (income) => {
  if (income >= 1000000) return `$${Number((income / 1000000).toFixed(2))}M`;
  if (income >= 1000) return `$${Number((income / 1000).toFixed(1))}k`;
  return `$${income}`;
};

export const RATE_CHART_OPTIONS = {
  responsive: true,
  // Fill the fixed-height container: at a 2:1 ratio the title and wrapped
  // legend leave no room for the plot on phones.
  maintainAspectRatio: false,
  interaction: {
    mode: "index",
    intersect: false,
  },
  elements: {
    point: {
      radius: 0,
      hoverRadius: 0,
    },
  },
  scales: {
    y: {
      min: 0,
      // Keeps low rates in proportion; the axis grows when rates exceed it.
      suggestedMax: 0.4,
      ticks: {
        color: DARK_CHART_THEME.tickColor,
        stepSize: 0.1,
        callback: (value) => `${(value * 100).toFixed(0)}%`,
      },
      grid: {
        color: DARK_CHART_THEME.gridColor,
      },
      stacked: true,
    },
    x: {
      type: "linear",
      min: 0,
      // End the axis at the actual income, but only label round numbers.
      bounds: "data",
      afterBuildTicks: (axis) => {
        const step = axis.ticks[1]?.value;
        if (!step) return;
        axis.ticks = axis.ticks.filter(({ value }) =>
          Number.isInteger(value / step),
        );
      },
      title: {
        display: true,
        text: "Income",
        color: DARK_CHART_THEME.textColor,
        font: { size: 14, weight: "500" },
      },
      ticks: {
        color: DARK_CHART_THEME.tickColor,
        precision: 0,
        autoSkipPadding: 12,
        maxRotation: 0,
        maxTicksLimit: 10,
        callback: formatIncomeTick,
      },
      grid: {
        display: false,
      },
    },
  },
  plugins: {
    title: {
      display: true,
      text: "Marginal and Effective Tax Rates",
      color: DARK_CHART_THEME.titleColor,
      font: { size: 18, weight: "600" },
      padding: { bottom: 12 },
    },
    legend: {
      labels: {
        color: DARK_CHART_THEME.textColor,
        usePointStyle: true,
        boxHeight: 8,
        padding: 12,
      },
    },
    tooltip: {
      backgroundColor: DARK_CHART_THEME.tooltipBg,
      titleColor: "#fff",
      bodyColor: DARK_CHART_THEME.textColor,
      footerColor: "#fff",
      borderColor: DARK_CHART_THEME.tooltipBorder,
      borderWidth: 1,
      cornerRadius: 8,
      padding: 12,
      usePointStyle: true,
      boxHeight: 8,
      position: "abovePlot",
      yAlign: "bottom",
      caretSize: 0,
      // Skip taxes that don't apply here, and list the rest top to bottom.
      filter: (item) => item.parsed.y > 0,
      itemSort: (a, b) => b.datasetIndex - a.datasetIndex,
      callbacks: {
        title: (items) =>
          items.length ? `At ${formatCurrency(items[0].parsed.x)} income` : "",
        label: (context) =>
          `${context.dataset.label}: ${formatRate(context.parsed.y)}`,
        footer: (items) => {
          const marginal = items
            .filter((item) => item.dataset.label !== EFFECTIVE_RATE_LABEL)
            .reduce((sum, item) => sum + item.parsed.y, 0);
          return `Total marginal rate: ${formatRate(marginal)}`;
        },
      },
    },
  },
};

/** Vertical guide at the income the tooltip describes. */
export const hoverGuidePlugin = {
  id: "hoverGuide",
  afterDatasetsDraw: (chart) => {
    const [active] = chart.tooltip?.getActiveElements() ?? [];
    if (!active) return;
    const { ctx, chartArea } = chart;
    ctx.save();
    ctx.beginPath();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
    ctx.lineWidth = 1;
    ctx.moveTo(active.element.x, chartArea.top);
    ctx.lineTo(active.element.x, chartArea.bottom);
    ctx.stroke();
    ctx.restore();
  },
};

export const RATE_CHART_PLUGINS = [hoverGuidePlugin];
