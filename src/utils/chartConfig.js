import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LogarithmicScale,
  BarController,
  BarElement,
  LineController,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  LogarithmicScale,
  BarController,
  BarElement,
  LineController,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
);

export const DARK_CHART_THEME = {
  textColor: "rgba(255, 255, 255, 0.8)",
  tickColor: "rgba(255, 255, 255, 0.6)",
  titleColor: "rgba(255, 255, 255, 0.9)",
  gridColor: "rgba(255, 255, 255, 0.08)",
  tooltipBg: "rgba(15, 15, 20, 0.92)",
  tooltipBorder: "rgba(255, 255, 255, 0.1)",
};

export { ChartJS };
