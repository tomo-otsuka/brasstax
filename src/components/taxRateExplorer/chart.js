import { Tooltip } from "chart.js";
import { DARK_CHART_THEME } from "../../utils/chartConfig";
import { formatCurrency } from "../../utils/formatters";
import { roundRate } from "../../utils/taxRateExplorer";

const AVERAGE_RATE_LABEL = "Average rate";
const SURFACE_COLOR = "#0f1012";
const LABEL_FONT = "Inter, -apple-system, sans-serif";
// Near $1M, New York takes back its lower brackets so fast that rates pass 100%.
// Cut that off rather than flatten the rest; the tooltip has the full rate.
const MAX_RATE_SHOWN = 0.7;
// How near the pointer has to be to a jump for the tooltip to name it.
const JUMP_HOVER_PX = 10;

// Sit in the half of the plot away from the pointer, so the tooltip never
// hides the layers it describes.
Tooltip.positioners.oppositeHalf = function (elements) {
  if (!elements.length) return false;
  const { left, right, top } = this.chart.chartArea;
  const isLeftHalf = elements[0].element.x < (left + right) / 2;
  return {
    x: isLeftHalf ? right : left,
    y: top,
    xAlign: isLeftHalf ? "right" : "left",
    yAlign: "top",
  };
};

/**
 * Stacked, stepped areas of each tax group's next-dollar rate plus a line for
 * the average rate, from `taxRateSeries` and the `groupTaxes` groups it covers.
 * Groups that never apply at these incomes are left out. A group can also lower
 * tax slightly, which has no area to draw, so `rates` keeps the exact figures.
 */
export function buildRateChartData({
  incomes,
  averageRates,
  groupRates,
  groups,
}) {
  const datasets = groups
    .map(({ label, color }, i) => ({ label, color, rates: groupRates[i] }))
    .filter(({ rates }) => rates.some((rate) => roundRate(rate) !== 0))
    .map(({ label, color, rates }, i) => ({
      label,
      data: rates.map((rate) => Math.max(0, rate)),
      rates,
      backgroundColor: color,
      // A thin surface-colored edge separates touching layers.
      borderColor: SURFACE_COLOR,
      borderWidth: 1,
      pointStyle: "rectRounded",
      // Each rate covers the step of income that starts at its point.
      stepped: "before",
      fill: i === 0 ? "origin" : "-1",
      stack: "tax-layers",
      order: 1,
    }));

  datasets.push({
    label: AVERAGE_RATE_LABEL,
    data: averageRates,
    borderColor: "#fff",
    backgroundColor: "#fff",
    borderWidth: 3,
    pointStyle: "line",
    fill: false,
    stack: "line-layer",
    order: 0,
  });

  return { labels: incomes, datasets };
}

/** A tooltip item's rate, before negative ones are drawn as zero. */
const itemRate = ({ dataset, dataIndex, parsed }) =>
  dataset.rates?.[dataIndex] ?? parsed.y;

const formatRate = (rate) => `${(roundRate(rate) * 100).toFixed(1)}%`;

const formatIncomeTick = (income) => {
  if (income >= 1000000) return `$${Number((income / 1000000).toFixed(2))}M`;
  if (income >= 1000) return `$${Number((income / 1000).toFixed(1))}k`;
  return `$${income}`;
};

/**
 * Chart options for the kind of income on the x axis (`incomeName`, such as
 * "wages"), with `marker` (`{ income, rate }`) as the user's position and
 * `jumps` from `taxRateSeries`.
 */
export const buildRateChartOptions = ({
  marker,
  jumps,
  incomeName,
  axisTitle,
}) => ({
  responsive: true,
  // Fill the fixed-height container instead of shrinking with phone widths.
  maintainAspectRatio: false,
  // Room above the plot for the marker's label.
  layout: { padding: { top: 26, right: 4 } },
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
      afterDataLimits: (axis) => {
        axis.max = Math.min(axis.max, MAX_RATE_SHOWN);
      },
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
      // End the axis at the last income, but only label round numbers.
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
        text: axisTitle,
        color: DARK_CHART_THEME.textColor,
        font: { size: 13, weight: "500" },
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
    youMarker: marker,
    jumpMarkers: { jumps },
    // The summary beside the chart names each color.
    legend: { display: false },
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
      position: "oppositeHalf",
      caretSize: 0,
      // Skip taxes that don't apply here, and list the rest top to bottom.
      filter: (item) => roundRate(itemRate(item)) !== 0,
      itemSort: (a, b) => b.datasetIndex - a.datasetIndex,
      callbacks: {
        title: (items) =>
          items.length
            ? `At ${formatCurrency(items[0].parsed.x)} of ${incomeName}`
            : "",
        label: (context) =>
          `${context.dataset.label}: ${formatRate(itemRate(context))}`,
        footer: (items) => {
          const nextDollar = items
            .filter((item) => item.dataset.label !== AVERAGE_RATE_LABEL)
            .reduce((sum, item) => sum + roundRate(itemRate(item)), 0);
          const lines = [`Tax on the next dollar: ${formatRate(nextDollar)}`];
          if (items.length) {
            const { x } = items[0].chart.scales;
            const pointer = x.getPixelForValue(items[0].parsed.x);
            jumps
              .filter(
                ({ income }) =>
                  Math.abs(x.getPixelForValue(income) - pointer) <=
                  JUMP_HOVER_PX,
              )
              .forEach(({ income, amount }) =>
                lines.push(
                  `One-time ${amount > 0 ? "jump" : "drop"} at ${formatCurrency(income)}: ${formatCurrency(Math.abs(amount))}`,
                ),
              );
          }
          return lines;
        },
      },
    },
  },
});

const drawLabel = (ctx, text, x, y, align) => {
  ctx.textAlign = align;
  ctx.lineJoin = "round";
  ctx.lineWidth = 4;
  ctx.strokeStyle = SURFACE_COLOR;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = "#fff";
  ctx.fillText(text, x, y);
};

/**
 * Marks the user's income with a line, a dot at their next-dollar rate and a
 * label, dims the incomes past it, and names the average rate line.
 */
export const youMarkerPlugin = {
  id: "youMarker",
  // Under the average line, over the layers: datasets draw from last to first
  // `order`, so this runs just before the line.
  beforeDatasetDraw: (chart, { index }, { income }) => {
    if (chart.data.datasets[index].label !== AVERAGE_RATE_LABEL) return;
    const { ctx, chartArea, scales } = chart;
    const x = scales.x.getPixelForValue(income);
    ctx.save();
    ctx.fillStyle = "rgba(15, 16, 18, 0.4)";
    ctx.fillRect(x, chartArea.top, chartArea.right - x, chartArea.height);
    ctx.restore();
  },
  afterDatasetsDraw: (chart, _, { income, rate }) => {
    const { ctx, chartArea, scales, data } = chart;
    const { left, right, top, bottom } = chartArea;
    const x = scales.x.getPixelForValue(income);
    const y = Math.max(top, scales.y.getPixelForValue(rate));
    ctx.save();

    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(x, top - 6);
    ctx.lineTo(x, bottom);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(x, y, 5, 0, 2 * Math.PI);
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.strokeStyle = SURFACE_COLOR;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = `600 13px ${LABEL_FONT}`;
    const text = `You: ${formatRate(rate)} on the next dollar`;
    const half = ctx.measureText(text).width / 2;
    const textX = Math.min(right - half, Math.max(left + half, x));
    drawLabel(ctx, text, textX, top - 13, "center");

    const averages = data.datasets.find(
      ({ label }) => label === AVERAGE_RATE_LABEL,
    ).data;
    const lineY = scales.y.getPixelForValue(averages[averages.length - 1]);
    ctx.font = `500 12px ${LABEL_FONT}`;
    // Below the line's end, or above it when there is no room below.
    const labelY = lineY + 30 > bottom ? lineY - 12 : lineY + 24;
    drawLabel(ctx, AVERAGE_RATE_LABEL, right - 6, labelY, "right");
    ctx.restore();
  },
};

/** A small triangle above each income where tax jumps by a one-time amount. */
export const jumpMarkersPlugin = {
  id: "jumpMarkers",
  afterDatasetsDraw: ({ ctx, chartArea, scales }, _, { jumps }) => {
    ctx.save();
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = SURFACE_COLOR;
    ctx.lineWidth = 2;
    jumps.forEach(({ income, rate }) => {
      const x = scales.x.getPixelForValue(income);
      const tip = Math.max(
        chartArea.top + 10,
        scales.y.getPixelForValue(rate) - 2,
      );
      ctx.beginPath();
      ctx.moveTo(x, tip);
      ctx.lineTo(x - 5, tip - 9);
      ctx.lineTo(x + 5, tip - 9);
      ctx.closePath();
      ctx.stroke();
      ctx.fill();
    });
    ctx.restore();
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

export const RATE_CHART_PLUGINS = [
  jumpMarkersPlugin,
  youMarkerPlugin,
  hoverGuidePlugin,
];
