import { formatCurrency } from "../../utils/formatters";
import { formatCompactCurrency } from "../../utils/formatters";
import { DARK_CHART_THEME } from "../../utils/chartConfig";

/**
 * Cumulative taxes under Prop 13 vs the revenue-neutral "fair tax".
 */
export const buildSavingsChartData = (timeSeriesData) => ({
  labels: timeSeriesData.labels,
  datasets: [
    {
      label: "Actual Cumulative Taxes (Prop 13)",
      data: timeSeriesData.actualCumulative,
      borderColor: "#d4af57",
      backgroundColor: "rgba(212, 175, 87, 0.12)",
      fill: true,
      tension: 0.3,
      pointRadius: 3,
      pointHoverRadius: 6,
    },
    {
      label: "Fair Tax (Revenue Neutral Rate)",
      data: timeSeriesData.fairTaxCumulative,
      borderColor: "#ef4444",
      backgroundColor: "rgba(239, 68, 68, 0.05)",
      fill: true,
      tension: 0.3,
      pointRadius: 3,
      pointHoverRadius: 6,
      borderDash: [5, 5],
    },
  ],
});

export const SAVINGS_CHART_OPTIONS = {
  responsive: true,
  maintainAspectRatio: true,
  aspectRatio: 2,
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
