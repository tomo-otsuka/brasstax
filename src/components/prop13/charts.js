import { formatCurrency } from "../../utils/formatters";
import { formatCompactCurrency } from "../../utils/formatters";
import { DARK_CHART_THEME } from "../../utils/chartConfig";

/**
 * The assessed value a property is taxed on vs its market value, by year.
 */
export const buildValueChartData = (timeSeriesData) => ({
  labels: timeSeriesData.labels,
  datasets: [
    {
      label: "Assessed value (what you're taxed on)",
      data: timeSeriesData.assessedValues,
      borderColor: "#d4af57",
      backgroundColor: "rgba(212, 175, 87, 0.12)",
      fill: true,
      tension: 0.3,
      pointRadius: 3,
      pointHoverRadius: 6,
    },
    {
      label: "Market value",
      data: timeSeriesData.marketValues,
      borderColor: "#8b5cf6",
      backgroundColor: "rgba(139, 92, 246, 0.08)",
      fill: true,
      tension: 0.3,
      pointRadius: 3,
      pointHoverRadius: 6,
      borderDash: [5, 5],
    },
  ],
});

export const VALUE_CHART_OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: true,
      position: "top",
      labels: { color: DARK_CHART_THEME.textColor },
    },
    tooltip: {
      callbacks: {
        label: (ctx) => `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y)}`,
      },
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: {
        color: DARK_CHART_THEME.tickColor,
        callback: (v) => formatCompactCurrency(v),
      },
      grid: { color: DARK_CHART_THEME.gridColor },
    },
    x: {
      ticks: { color: DARK_CHART_THEME.tickColor },
      grid: { color: DARK_CHART_THEME.gridColor },
    },
  },
};
