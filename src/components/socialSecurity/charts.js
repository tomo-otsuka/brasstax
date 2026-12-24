import {
  roiComparison,
  historicalProjections,
} from "../../data/socialSecurityData";

/** Breaks a long label into two lines so narrow charts don't cut it off. */
export const splitLabel = (label) => {
  const words = label.split(" ");
  const middle = Math.ceil(words.length / 2);
  return [words.slice(0, middle).join(" "), words.slice(middle).join(" ")];
};

// Static chart data and options for the reference tabs.
export const roiChartData = {
  labels: roiComparison.map((r) => splitLabel(r.group)),
  datasets: [
    {
      label: "Benefits received per $1 of tax paid",
      data: roiComparison.map((r) => r.ratio),
      backgroundColor: (ctx) => {
        const value = ctx.raw;
        if (value > 100) return "rgba(251, 191, 36, 0.8)"; // Gold
        if (value > 1.5) return "rgba(16, 185, 129, 0.8)"; // Green
        if (value >= 1.0) return "rgba(212, 175, 87, 0.85)"; // Brass
        return "rgba(239, 68, 68, 0.8)"; // Red
      },
      borderColor: (ctx) => {
        const value = ctx.raw;
        if (value > 100) return "#f59e0b";
        if (value > 1.5) return "#059669";
        if (value >= 1.0) return "#d4af57";
        return "#dc2626";
      },
      borderWidth: 1,
      borderRadius: 4,
    },
  ],
};

export const roiChartOptions = {
  indexAxis: "y",
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        title: ([item]) => roiComparison[item.dataIndex].group,
        label: (ctx) => `Got back ${ctx.raw}x the taxes paid`,
        afterLabel: (ctx) => {
          const idx = ctx.dataIndex;
          return roiComparison[idx].description;
        },
      },
    },
  },
  scales: {
    x: {
      type: "logarithmic",
      title: {
        display: true,
        text: "Benefits ÷ taxes paid (log scale)",
        color: "rgba(255, 255, 255, 0.7)",
        font: { weight: "bold" },
      },
      ticks: {
        color: "rgba(255, 255, 255, 0.6)",
        callback: function (value) {
          if (
            value === 0.1 ||
            value === 1 ||
            value === 10 ||
            value === 100 ||
            value === 1000
          ) {
            return value + "x";
          }
          return null;
        },
      },
      grid: { color: "rgba(255, 255, 255, 0.1)" },
    },
    y: {
      ticks: { color: "rgba(255, 255, 255, 0.7)" },
      grid: { color: "rgba(255, 255, 255, 0.08)" },
    },
  },
};

export const generationalValueData = {
  labels: [
    "Greatest Gen (~1920)",
    "Silent Gen (~1935)",
    "Boomer (~1950)",
    "Gen X (~1970)",
    "Millennial (~1985)",
    "Gen Z (~2000+)",
  ],
  datasets: [
    {
      label: "Median lifetime taxes paid",
      data: [50000, 150000, 350000, 450000, 550000, 650000],
      backgroundColor: "rgba(239, 68, 68, 0.8)",
      borderRadius: 4,
    },
    {
      label: "Median lifetime benefits received",
      data: [250000, 300000, 400000, 420000, 430000, 450000],
      backgroundColor: "rgba(16, 185, 129, 0.8)",
      borderRadius: 4,
    },
  ],
};

export const generationalValueOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: "top", labels: { color: "rgba(255, 255, 255, 0.8)" } },
    tooltip: {
      callbacks: {
        label: (ctx) => `${ctx.dataset.label}: $${ctx.raw.toLocaleString()}`,
      },
    },
  },
  scales: {
    y: {
      title: {
        display: true,
        text: "Lifetime total (inflation-adjusted)",
        color: "rgba(255, 255, 255, 0.7)",
        font: { weight: "bold" },
      },
      ticks: {
        color: "rgba(255, 255, 255, 0.6)",
        callback: (value) => "$" + value / 1000 + "k",
      },
      grid: { color: "rgba(255, 255, 255, 0.1)" },
    },
    x: {
      ticks: { color: "rgba(255, 255, 255, 0.6)" },
      grid: { color: "rgba(255, 255, 255, 0.1)" },
    },
  },
};

export const historicalProjectionData = {
  datasets: [
    {
      label: "Projected year funds run out",
      data: historicalProjections.map((h) => ({
        x: parseInt(h.year.split(" ")[0]),
        y: parseInt(h.depletion.split(" ")[0]),
      })),
      backgroundColor: "rgba(212, 175, 87, 0.16)",
      borderColor: "rgba(212, 175, 87, 0.85)",
      borderWidth: 2,
      pointBackgroundColor: (ctx) => {
        const idx = ctx.dataIndex;
        return idx === historicalProjections.length - 1
          ? "#60a5fa"
          : "rgba(212, 175, 87, 0.85)";
      },
      pointBorderColor: (ctx) => {
        const idx = ctx.dataIndex;
        return idx === historicalProjections.length - 1
          ? "#60a5fa"
          : "rgba(212, 175, 87, 0.85)";
      },
      pointRadius: 4,
      pointHoverRadius: 6,
      fill: true,
      tension: 0,
    },
  ],
};

export const historicalProjectionOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        title: (ctx) => `${ctx[0].parsed.x} report`,
        label: (ctx) => `Funds run out in ${ctx.parsed.y}`,
      },
    },
  },
  scales: {
    x: {
      type: "linear",
      title: {
        display: true,
        text: "Report year",
        color: "rgba(255, 255, 255, 0.7)",
      },
      ticks: {
        color: "rgba(255, 255, 255, 0.6)",
        stepSize: 5,
        callback: (value) => value.toString(),
      },
      grid: { color: "rgba(255, 255, 255, 0.1)" },
    },
    y: {
      reverse: true,
      min: 2010,
      max: 2090,
      ticks: {
        stepSize: 10,
        color: "rgba(255, 255, 255, 0.6)",
        callback: (value) => value.toString(),
      },
      title: {
        display: true,
        text: "Projected year funds run out",
        color: "rgba(255, 255, 255, 0.7)",
      },
      grid: { color: "rgba(255, 255, 255, 0.1)" },
    },
  },
};
