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
  textColor: "rgba(244, 244, 245, 0.85)",
  tickColor: "rgba(161, 161, 170, 0.8)",
  titleColor: "rgba(244, 244, 245, 0.92)",
  gridColor: "rgba(255, 255, 255, 0.06)",
  tooltipBg: "rgba(18, 20, 24, 0.96)",
  tooltipBorder: "rgba(212, 175, 87, 0.25)",
};

export { ChartJS };
