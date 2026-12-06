import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Paper,
  Slider,
  Divider,
  Switch,
  FormControlLabel,
  Chip,
  Alert,
  Button,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip as MuiTooltip,
} from "@mui/material";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import RocketLaunchIcon from "@mui/icons-material/RocketLaunch";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import TimelineIcon from "@mui/icons-material/Timeline";
import ShareIcon from "@mui/icons-material/Share";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { usePageMeta } from "./common/usePageMeta";
import {
  getActualClose,
  getLatestActual,
  buildLots,
  aggregateLots,
} from "./ipoActuals";
import {
  IPO_CONFIGS,
  IPO_ORDER,
  INDEX_BENCHMARKS,
  generateTradingDates,
  calendarDaysBetween,
  getTodayIndex,
  indexFloatPercentForDate,
} from "./ipoConfigs";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
);

// Shared chart color palette aligned with theme
const CHART_COLORS = {
  teal: {
    border: "#2dd4bf",
    bg: "rgba(45, 212, 191, 0.15)",
  },
  indigo: {
    border: "#818cf8",
    bg: "rgba(129, 140, 248, 0.15)",
  },
  purple: {
    border: "#c084fc",
    bg: "rgba(192, 132, 252, 0.15)",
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

const tooltipSlotProps = {
  tooltip: {
    sx: {
      bgcolor: "rgba(15, 23, 42, 0.95)",
      backdropFilter: "blur(4px)",
      color: "#f8fafc",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      boxShadow:
        "0 10px 15px -3px rgba(0, 0, 0, 0.3), 0 4px 6px -2px rgba(0, 0, 0, 0.15)",
      p: 1.5,
      borderRadius: 2,
    },
  },
  arrow: {
    sx: {
      color: "rgba(15, 23, 42, 0.95)",
    },
  },
};

const formatMoneyShort = (valInB) => {
  if (valInB === 0) return "$0M";
  if (valInB >= 1000) return `$${(valInB / 1000).toFixed(1)}T`;
  if (valInB >= 1) return `$${valInB.toFixed(2)}B`;
  return `$${(valInB * 1000).toFixed(0)}M`;
};

const formatMoneyLong = (valInB) => {
  if (valInB === 0) return "$0 Million";
  if (valInB >= 1000) return `$${(valInB / 1000).toFixed(1)} Trillion`;
  if (valInB >= 1) return `$${valInB.toFixed(2)} Billion`;
  return `$${(valInB * 1000).toFixed(0)} Million`;
};

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
};

const clampPrice = (value, { min, max }) => Math.min(max, Math.max(min, value));

const getDefaultPriceForConfig = (config) => {
  const latestActual = getLatestActual(config.actuals.closes);
  if (latestActual) {
    const { step } = config.priceSlider;
    return clampPrice(
      Math.round(latestActual.close / step) * step,
      config.priceSlider,
    );
  }
  return config.defaultPrice;
};

const resolveTickerId = (rawTicker) => {
  const normalized = rawTicker ? rawTicker.toLowerCase() : "";
  return IPO_CONFIGS[normalized] ? normalized : "spcx";
};

const readParamForTicker = (key, tickerId, routerParams) => {
  const fromRouter = routerParams?.get(key);
  if (fromRouter !== null && fromRouter !== undefined) return fromRouter;
  if (tickerId === "spcx") {
    return new URLSearchParams(window.location.search).get(key);
  }
  return null;
};

const hydrateStateFromParams = (tickerId, routerParams) => {
  const cfg = IPO_CONFIGS[tickerId];
  const dates = generateTradingDates(cfg.ipoDate, cfg.endDate);

  const rawPrice = readParamForTicker("price", tickerId, routerParams);
  let hydratedPrice = getDefaultPriceForConfig(cfg);
  if (rawPrice !== null && rawPrice.trim() !== "" && !isNaN(Number(rawPrice))) {
    hydratedPrice = clampPrice(Number(rawPrice), cfg.priceSlider);
  }

  const rawDay = readParamForTicker("day", tickerId, routerParams);
  let hydratedDay = getTodayIndex(dates);
  if (rawDay !== null && rawDay.trim() !== "" && !isNaN(Number(rawDay))) {
    const parsedDay = Math.floor(Number(rawDay));
    if (parsedDay >= 0 && parsedDay < dates.length) {
      hydratedDay = parsedDay;
    }
  }

  const rawToggle = readParamForTicker(
    cfg.floatToggle.paramKey,
    tickerId,
    routerParams,
  );
  const hydratedToggle =
    rawToggle !== null ? rawToggle === "true" : cfg.floatToggle.defaultValue;

  const rawSp500 = readParamForTicker(
    "sp500Profitable",
    tickerId,
    routerParams,
  );
  const hydratedSp500 = rawSp500 !== null ? rawSp500 === "true" : false;

  return {
    price: hydratedPrice,
    daysSinceIpo: hydratedDay,
    floatToggleEnabled: hydratedToggle,
    sp500ProfitabilityMet: hydratedSp500,
  };
};

// Module-level Chart.js plugins reading live indices from `pluginOptions`
// so `chart.update()` always reflects the latest slider/Today state.
const pastShadingPlugin = {
  id: "pastShading",
  beforeDatasetsDraw: (chart, _args, pluginOptions) => {
    const {
      ctx,
      chartArea: { top, bottom, left, right },
      scales: { x },
    } = chart;
    const idx = Math.min(
      pluginOptions?.index ?? 0,
      pluginOptions?.maxIndex ?? 0,
    );
    const xCoord = x.getPixelForValue(idx);
    if (!isFinite(xCoord)) return;
    const shadeRight = Math.max(left, Math.min(xCoord, right));
    ctx.save();
    ctx.fillStyle = "rgba(255, 255, 255, 0.035)";
    ctx.fillRect(left, top, shadeRight - left, bottom - top);
    ctx.restore();
  },
};

const todayLinePlugin = {
  id: "todayLine",
  afterDraw: (chart, _args, pluginOptions) => {
    const idx = pluginOptions?.index;
    if (idx === undefined || idx === null) return;
    const {
      ctx,
      chartArea: { top, bottom },
      scales: { x },
    } = chart;
    const xCoord = x.getPixelForValue(idx);
    if (!isFinite(xCoord) || xCoord < x.left || xCoord > x.right) return;
    ctx.save();
    ctx.beginPath();
    ctx.strokeStyle = "rgba(248, 250, 252, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([]);
    ctx.moveTo(xCoord, top);
    ctx.lineTo(xCoord, bottom);
    ctx.stroke();
    ctx.fillStyle = "rgba(248, 250, 252, 0.8)";
    ctx.font = "11px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("Today", xCoord + 6, top + 12);
    ctx.restore();
  },
};

const verticalLinePlugin = {
  id: "verticalLine",
  afterDraw: (chart, _args, pluginOptions) => {
    const idx = pluginOptions?.index;
    if (idx === undefined || idx === null) return;
    const {
      ctx,
      chartArea: { top, bottom },
      scales: { x },
    } = chart;
    const xCoord = x.getPixelForValue(idx);
    if (isFinite(xCoord) && xCoord >= x.left && xCoord <= x.right) {
      ctx.save();
      ctx.beginPath();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 5]);
      ctx.moveTo(xCoord, top);
      ctx.lineTo(xCoord, bottom);
      ctx.stroke();
      ctx.restore();
    }
  },
};

const CHART_PLUGINS = [pastShadingPlugin, todayLinePlugin, verticalLinePlugin];

const eventColor = (type) => {
  if (type === "upward") return "#34d399";
  if (type === "downward") return "#f87171";
  return "#818cf8";
};

const eventBg = (type) =>
  type === "upward"
    ? "rgba(52, 211, 153, 0.08)"
    : type === "downward"
      ? "rgba(248, 113, 113, 0.08)"
      : "rgba(129, 140, 248, 0.08)";

const EventIcon = ({ type }) =>
  type === "upward" ? (
    <TrendingUpIcon sx={{ color: eventColor(type), fontSize: 22 }} />
  ) : type === "downward" ? (
    <TrendingDownIcon sx={{ color: eventColor(type), fontSize: 22 }} />
  ) : (
    <RocketLaunchIcon sx={{ color: eventColor(type), fontSize: 22 }} />
  );

// Compact per-card ledger for a fund's purchase lots: the inclusion buy
// plus one incremental buy per float increase, with the aggregate
// mark-to-market P&L as the anchor.
const LedgerBlock = ({ ledger }) => {
  if (!ledger) return null;
  const gain = ledger.totalMarkToMarketB >= 0;
  const accent = gain ? "#34d399" : "#f87171";
  const TrendIcon = gain ? TrendingUpIcon : TrendingDownIcon;
  const row = { display: "flex", justifyContent: "space-between", gap: 1 };
  const multiLot = ledger.lots.length > 1;
  return (
    <Box
      sx={{
        mt: 1.5,
        p: 1.25,
        borderRadius: "8px",
        border: `1px solid ${accent}33`,
        bgcolor: gain
          ? "rgba(52, 211, 153, 0.06)"
          : "rgba(248, 113, 113, 0.06)",
      }}
    >
      <Box sx={{ ...row, alignItems: "center" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <Typography variant="caption" color="text.secondary">
            Deployed{multiLot ? ` (${ledger.lots.length} lots)` : ""}
          </Typography>
          {!multiLot && ledger.lots[0].source === "disclosed" && (
            <Chip
              label="Disclosed"
              size="small"
              variant="outlined"
              sx={{
                height: 16,
                fontSize: "0.6rem",
                "& .MuiChip-label": { px: 0.6 },
              }}
            />
          )}
        </Box>
        <Typography variant="caption" sx={{ fontWeight: 600 }}>
          {formatMoneyShort(ledger.totalDeployedB)} @ $
          {ledger.avgBuyPrice.toFixed(2)}
          {multiLot ? " avg" : ""}
        </Typography>
      </Box>
      {multiLot ? (
        ledger.lots.map((lot) => (
          <Box sx={row} key={lot.date}>
            <Typography variant="caption" color="text.secondary" sx={{ pl: 1 }}>
              {formatDate(lot.date)}
              {lot.source === "disclosed" ? " (disclosed)" : ""}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {formatMoneyShort(lot.capitalDeployedB)} @ $
              {lot.buyPrice.toFixed(2)}
            </Typography>
          </Box>
        ))
      ) : (
        <Box sx={row}>
          <Typography variant="caption" color="text.secondary">
            {formatDate(ledger.lots[0].date)}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            now ${ledger.latestClose.toFixed(2)}
          </Typography>
        </Box>
      )}
      {multiLot && (
        <Box sx={row}>
          <Box />
          <Typography variant="caption" color="text.secondary">
            now ${ledger.latestClose.toFixed(2)}
          </Typography>
        </Box>
      )}
      <Divider sx={{ my: 0.75, borderColor: `${accent}22` }} />
      <Box sx={{ ...row, alignItems: "center" }}>
        <Typography variant="caption" color="text.secondary">
          Mark-to-Market
        </Typography>
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <TrendIcon sx={{ color: accent, fontSize: 16 }} />
          <Typography variant="body2" sx={{ fontWeight: 700, color: accent }}>
            {gain ? "+" : "-"}
            {formatMoneyShort(Math.abs(ledger.totalMarkToMarketB))} (
            {gain ? "+" : ""}
            {ledger.percentChange.toFixed(1)}%)
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

const SectionHeader = ({ icon, children }) => (
  <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 3, mt: 5 }}>
    {React.cloneElement(icon, {
      sx: { color: "primary.main", fontSize: 28 },
    })}
    <Typography variant="h5" sx={{ fontWeight: 600 }}>
      {children}
    </Typography>
  </Box>
);

export const MegaCapIpoVisualizer = ({
  searchParams,
  setSearchParams,
  showSnackbar,
}) => {
  const initialTicker = resolveTickerId(
    searchParams?.get("ticker") ??
      new URLSearchParams(window.location.search).get("ticker"),
  );
  const initialHydratedRef = useRef(null);
  if (initialHydratedRef.current === null) {
    initialHydratedRef.current = hydrateStateFromParams(
      initialTicker,
      searchParams,
    );
  }

  const [activeTicker, setActiveTicker] = useState(initialTicker);
  const [price, setPrice] = useState(initialHydratedRef.current.price);
  const [daysSinceIpo, setDaysSinceIpo] = useState(
    initialHydratedRef.current.daysSinceIpo,
  );
  const [floatToggleEnabled, setFloatToggleEnabled] = useState(
    initialHydratedRef.current.floatToggleEnabled,
  );
  const [sp500ProfitabilityMet, setSp500ProfitabilityMet] = useState(
    initialHydratedRef.current.sp500ProfitabilityMet,
  );

  const config = IPO_CONFIGS[activeTicker];

  const simulatedDates = useMemo(
    () => generateTradingDates(config.ipoDate, config.endDate),
    [config.ipoDate, config.endDate],
  );

  // Sync state when URL searchParams change externally (e.g. /spcx-ipo redirect,
  // shared URL navigation, or browser back/forward).
  const searchParamsStr = searchParams ? searchParams.toString() : "";
  const lastInternalParamsRef = useRef(searchParamsStr);
  useEffect(() => {
    if (searchParamsStr === lastInternalParamsRef.current) return;
    lastInternalParamsRef.current = searchParamsStr;
    const nextTicker = resolveTickerId(
      searchParams?.get("ticker") ??
        new URLSearchParams(window.location.search).get("ticker"),
    );
    const hydrated = hydrateStateFromParams(nextTicker, searchParams);
    setActiveTicker(nextTicker);
    setPrice(hydrated.price);
    setDaysSinceIpo(hydrated.daysSinceIpo);
    setFloatToggleEnabled(hydrated.floatToggleEnabled);
    setSp500ProfitabilityMet(hydrated.sp500ProfitabilityMet);
  }, [searchParams, searchParamsStr]);

  usePageMeta({
    title: `${config.ticker} — Mega-Cap IPO & Index Inclusion Dynamics`,
    description:
      "Model index inclusion timelines, float dynamics, and forced passive buying for mega-cap IPOs like SpaceX (SPCX) and Anthropic (ANT).",
  });

  const handleTickerChange = (event, nextId) => {
    if (!nextId || nextId === activeTicker || !IPO_CONFIGS[nextId]) return;
    const nextConfig = IPO_CONFIGS[nextId];
    const nextDates = generateTradingDates(
      nextConfig.ipoDate,
      nextConfig.endDate,
    );
    setActiveTicker(nextId);
    setPrice(getDefaultPriceForConfig(nextConfig));
    setDaysSinceIpo(getTodayIndex(nextDates));
    setFloatToggleEnabled(nextConfig.floatToggle.defaultValue);
    setSp500ProfitabilityMet(false);
    if (setSearchParams) {
      const nextParams = new URLSearchParams({ ticker: nextId });
      lastInternalParamsRef.current = nextParams.toString();
      setSearchParams(nextParams, { replace: true });
    }
  };

  // Build a shareable URL on demand (Share button). Not mirrored into the
  // address bar so refreshes keep defaulting to today's date and latest price.
  const getShareUrl = () => {
    const params = new URLSearchParams();
    params.set("ticker", activeTicker);
    params.set("price", price);
    params.set("day", safeDayIndex);
    params.set(config.floatToggle.paramKey, floatToggleEnabled);
    params.set("sp500Profitable", sp500ProfitabilityMet);
    return `${window.location.origin}${window.location.pathname}#/ipo-inclusion?${params.toString()}`;
  };

  const chartData = useMemo(() => {
    const floatValues = [];
    const actualPrices = [];
    const weightsByBenchmark = Object.fromEntries(
      INDEX_BENCHMARKS.map((b) => [b.id, []]),
    );

    simulatedDates.forEach((dateStr, index) => {
      const tradingDaysSinceIpo = index + 1;
      const calendarDays = calendarDaysBetween(config.ipoDate, dateStr);

      const actualClose = getActualClose(dateStr, config.actuals.closes);
      actualPrices.push(actualClose);
      const priceForDate = actualClose !== null ? actualClose : price;
      const currentListedMarketCapB = priceForDate * config.listedSharesB;

      const currentFloat = config.floatPercentForDay(
        calendarDays,
        floatToggleEnabled,
      );
      floatValues.push(currentFloat);

      const indexFloat = indexFloatPercentForDate(
        config,
        dateStr,
        floatToggleEnabled,
      );
      const floatCapB = currentListedMarketCapB * (indexFloat / 100);

      INDEX_BENCHMARKS.forEach((benchmark) => {
        const inclusion = config.inclusions[benchmark.id];
        const included = inclusion.isIncluded(
          dateStr,
          tradingDaysSinceIpo,
          calendarDays,
          sp500ProfitabilityMet,
        );
        if (!included) {
          weightsByBenchmark[benchmark.id].push(0);
          return;
        }
        const effectiveCapB =
          benchmark.weightingType === "qqq3x"
            ? Math.min(currentListedMarketCapB, 3 * floatCapB)
            : floatCapB;
        const weight =
          (effectiveCapB / (benchmark.marketCapB + effectiveCapB)) * 100;
        weightsByBenchmark[benchmark.id].push(weight);
      });
    });

    return {
      dates: simulatedDates,
      floatValues,
      weightsByBenchmark,
      actualPrices,
    };
  }, [
    simulatedDates,
    config,
    floatToggleEnabled,
    price,
    sp500ProfitabilityMet,
  ]);

  const safeDayIndex = Math.min(
    Math.max(0, daysSinceIpo),
    Math.max(0, chartData.dates.length - 1),
  );
  const currentFloat = chartData.floatValues[safeDayIndex] ?? 0;
  const selectedDateStr = chartData.dates[safeDayIndex] ?? config.ipoDate;
  const selectedActualClose = getActualClose(
    selectedDateStr,
    config.actuals.closes,
  );
  const calendarDaysSelected = calendarDaysBetween(
    config.ipoDate,
    selectedDateStr,
  );
  const impliedMarketCapB = price * config.impliedSharesB;

  const totalBenchmarkedAumB = INDEX_BENCHMARKS.reduce(
    (sum, b) => sum + b.aumB,
    0,
  );

  const weightByBenchmarkOnSelected = Object.fromEntries(
    INDEX_BENCHMARKS.map((b) => [
      b.id,
      chartData.weightsByBenchmark[b.id][safeDayIndex] ?? 0,
    ]),
  );

  const forcedBuyingByBenchmark = Object.fromEntries(
    INDEX_BENCHMARKS.map((b) => [
      b.id,
      b.aumB * (weightByBenchmarkOnSelected[b.id] / 100),
    ]),
  );

  const totalForcedBuyingB = INDEX_BENCHMARKS.reduce(
    (sum, b) => sum + forcedBuyingByBenchmark[b.id],
    0,
  );

  const todayIndex = getTodayIndex(chartData.dates);
  const todayStr = chartData.dates[todayIndex] ?? selectedDateStr;

  const latestActual = getLatestActual(config.actuals.closes);
  const hasActuals = latestActual !== null;

  // ──────── Inclusion ledger (actual-price reality check) ────────
  const ledgersById = useMemo(() => {
    const floatOn = (dateStr) =>
      indexFloatPercentForDate(config, dateStr, floatToggleEnabled);

    const floatChangeEvents = [];
    for (let i = 1; i < simulatedDates.length; i++) {
      const floatBeforePct = floatOn(simulatedDates[i - 1]);
      const floatAfterPct = floatOn(simulatedDates[i]);
      if (floatAfterPct !== floatBeforePct) {
        floatChangeEvents.push({
          date: simulatedDates[i],
          floatBeforePct,
          floatAfterPct,
        });
      }
    }

    const weightFormulaFor = (benchmark) => (p, floatPct) => {
      const floatCapB = p * config.listedSharesB * (floatPct / 100);
      const effectiveCapB =
        benchmark.weightingType === "qqq3x"
          ? Math.min(p * config.listedSharesB, 3 * floatCapB)
          : floatCapB;
      return (effectiveCapB / (benchmark.marketCapB + effectiveCapB)) * 100;
    };

    const result = {};
    INDEX_BENCHMARKS.forEach((benchmark) => {
      if (benchmark.id === "sp500" && !sp500ProfitabilityMet) {
        result[benchmark.id] = null;
        return;
      }
      const inc = config.inclusions[benchmark.id];
      result[benchmark.id] = aggregateLots(
        buildLots({
          events: [
            {
              date: inc.executionDate,
              floatBeforePct: null,
              floatAfterPct: floatOn(inc.executionDate),
            },
            ...floatChangeEvents.filter((ev) => ev.date > inc.effectiveDate),
          ],
          aumB: benchmark.aumB,
          weightPct: weightFormulaFor(benchmark),
          closes: config.actuals.closes,
          disclosedLot: config.disclosedLots[benchmark.id] || null,
        }),
        latestActual ? latestActual.close : null,
      );
    });
    return result;
  }, [
    config,
    floatToggleEnabled,
    simulatedDates,
    sp500ProfitabilityMet,
    latestActual,
  ]);

  const fundLedgers = INDEX_BENCHMARKS.map((b) => ledgersById[b.id]);
  const totalMarkToMarketB = fundLedgers.reduce(
    (sum, ledger) => sum + (ledger?.totalMarkToMarketB ?? 0),
    0,
  );
  const hasAnyLedger = fundLedgers.some(Boolean);
  const totalDeployedB = fundLedgers.reduce(
    (sum, ledger) => sum + (ledger?.totalDeployedB ?? 0),
    0,
  );
  const totalPercentChange =
    totalDeployedB > 0 ? (totalMarkToMarketB / totalDeployedB) * 100 : null;

  const disclosedFundNames = Object.keys(config.disclosedLots).map((k) =>
    k.toUpperCase(),
  );

  // Shared dark-mode chart options
  const chartTextColor = "rgba(255, 255, 255, 0.7)";
  const chartGridColor = "rgba(255, 255, 255, 0.06)";

  const getPointSettings = (dataArray, colorBorder) => {
    const radii = new Array(dataArray.length).fill(0);
    const hoverRadii = new Array(dataArray.length).fill(5);
    const bgColors = new Array(dataArray.length).fill(colorBorder);
    const borderColors = new Array(dataArray.length).fill(colorBorder);
    const borderWidths = new Array(dataArray.length).fill(0);

    if (safeDayIndex >= 0 && safeDayIndex < dataArray.length) {
      radii[safeDayIndex] = 6;
      hoverRadii[safeDayIndex] = 8;
      bgColors[safeDayIndex] = colorBorder;
      borderColors[safeDayIndex] = "#ffffff";
      borderWidths[safeDayIndex] = 2;
    }

    return {
      pointRadius: radii,
      pointHoverRadius: hoverRadii,
      pointBackgroundColor: bgColors,
      pointBorderColor: borderColors,
      pointBorderWidth: borderWidths,
      pointHoverBackgroundColor: colorBorder,
    };
  };

  const floatPointSettings = getPointSettings(
    chartData.floatValues,
    CHART_COLORS.teal.border,
  );

  const floatDatasets = [
    {
      label: `${config.ticker} Estimated Public Float (%)`,
      data: chartData.floatValues,
      borderColor: CHART_COLORS.teal.border,
      backgroundColor: CHART_COLORS.teal.bg,
      tension: 0.1,
      fill: true,
      stepped: true,
      ...floatPointSettings,
      borderWidth: 2,
      yAxisID: "y",
    },
  ];

  if (hasActuals) {
    floatDatasets.push({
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

  const floatChartData = {
    labels: chartData.dates,
    datasets: floatDatasets,
  };

  const floatChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: "index",
      intersect: false,
    },
    onClick: (event, elements) => {
      if (elements && elements.length > 0) {
        setDaysSinceIpo(elements[0].index);
      }
    },
    plugins: {
      legend: {
        position: "top",
        labels: { color: chartTextColor, usePointStyle: true, padding: 16 },
      },
      title: {
        display: true,
        text: `${config.ticker} Float: Actual to Date, Projected Forward`,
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
        callbacks: {
          label: (context) => {
            if (context.parsed.y == null) return null;
            return context.dataset.yAxisID === "y1"
              ? `Actual Close: $${context.parsed.y.toFixed(2)}`
              : `Float: ${context.parsed.y}%`;
          },
        },
      },
      pastShading: {
        index: todayIndex,
        maxIndex: Math.max(0, chartData.dates.length - 1),
      },
      todayLine: { index: todayIndex },
      verticalLine: { index: safeDayIndex },
    },
    scales: {
      y: {
        position: hasActuals ? "right" : "left",
        beginAtZero: true,
        max: 100,
        title: {
          display: true,
          text: "Public Float (%)",
          color: chartTextColor,
        },
        ticks: { color: chartTextColor },
        grid: hasActuals
          ? { drawOnChartArea: false }
          : { color: chartGridColor },
      },
      ...(hasActuals
        ? {
            y1: {
              position: "left",
              beginAtZero: true,
              title: {
                display: true,
                text: `${config.ticker} Price ($)`,
                color: chartTextColor,
              },
              ticks: { color: chartTextColor },
              grid: { color: chartGridColor },
            },
          }
        : {}),
      x: {
        title: { display: true, text: "Date", color: chartTextColor },
        ticks: { maxTicksLimit: 10, color: chartTextColor },
        grid: { color: chartGridColor },
      },
    },
  };

  const etfData = {
    labels: chartData.dates,
    datasets: INDEX_BENCHMARKS.map((benchmark) => {
      const series = chartData.weightsByBenchmark[benchmark.id];
      const palette = CHART_COLORS[benchmark.colorKey];
      return {
        label: benchmark.chartLabel,
        data: series,
        borderColor: palette.border,
        backgroundColor: palette.bg,
        tension: 0.1,
        fill: true,
        stepped: true,
        ...getPointSettings(series, palette.border),
        borderWidth: 2,
      };
    }),
  };

  const etfOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: "index",
      intersect: false,
    },
    onClick: (event, elements) => {
      if (elements && elements.length > 0) {
        setDaysSinceIpo(elements[0].index);
      }
    },
    plugins: {
      legend: {
        position: "top",
        labels: { color: chartTextColor, usePointStyle: true, padding: 16 },
      },
      title: {
        display: true,
        text: `${config.ticker} ETF Inclusion Weights Over Time`,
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
        callbacks: {
          label: (context) =>
            `${context.dataset.label.replace(" (%)", "")}: ${context.parsed.y.toFixed(3)}%`,
        },
      },
      pastShading: {
        index: todayIndex,
        maxIndex: Math.max(0, chartData.dates.length - 1),
      },
      todayLine: { index: todayIndex },
      verticalLine: { index: safeDayIndex },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: { display: true, text: "Weight (%)", color: chartTextColor },
        ticks: { color: chartTextColor },
        grid: { color: chartGridColor },
      },
      x: {
        title: { display: true, text: "Date", color: chartTextColor },
        ticks: { maxTicksLimit: 10, color: chartTextColor },
        grid: { color: chartGridColor },
      },
    },
  };

  const timelineItems = [];
  let todayDividerInserted = false;
  config.events.forEach((event) => {
    if (!todayDividerInserted && event.date > todayStr) {
      timelineItems.push({ isToday: true, date: todayStr });
      todayDividerInserted = true;
    }
    timelineItems.push({ ...event, isPast: event.date <= todayStr });
  });
  if (!todayDividerInserted) {
    timelineItems.push({ isToday: true, date: todayStr });
  }

  return (
    <Box>
      {/* ──────── Title Section ──────── */}
      <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
        <Grid size="grow">
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1 }}>
            <Typography
              variant="h3"
              component="h1"
              sx={{
                background: "linear-gradient(135deg, #ffffff 0%, #818cf8 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                fontWeight: 900,
                letterSpacing: "-0.02em",
                fontSize: { xs: "1.8rem", md: "2.5rem" },
              }}
            >
              Mega-Cap IPO & Index Inclusion Dynamics
            </Typography>
          </Box>
        </Grid>
        <Grid>
          <Button
            variant="contained"
            startIcon={<ShareIcon />}
            onClick={() => {
              navigator.clipboard.writeText(getShareUrl());
              if (showSnackbar) {
                showSnackbar();
              }
            }}
          >
            Share
          </Button>
        </Grid>
      </Grid>
      <Typography
        variant="body1"
        color="text.secondary"
        sx={{ mb: 3, maxWidth: 850 }}
      >
        Model the disruptions to major equity indexes caused by trillion-dollar
        IPOs with tightly constrained initial floats. Switch between{" "}
        <strong>SpaceX (SPCX)</strong> and <strong>Anthropic (ANT)</strong> to
        compare how fast-track rules, staggered lockups, and quarterly rebalance
        lags drive forced passive buying.
      </Typography>

      {/* ──────── IPO Ticker Switcher ──────── */}
      <Box sx={{ mb: 4 }}>
        <ToggleButtonGroup
          value={activeTicker}
          exclusive
          onChange={handleTickerChange}
          aria-label="Select mega-cap IPO"
          sx={{
            flexWrap: "wrap",
            gap: 1.5,
            "& .MuiToggleButtonGroup-grouped": {
              borderRadius: "12px !important",
              border: "1px solid rgba(255, 255, 255, 0.12) !important",
              px: 2.5,
              py: 1.25,
              textTransform: "none",
              textAlign: "left",
              bgcolor: "rgba(255, 255, 255, 0.02)",
              "&.Mui-selected": {
                bgcolor: "rgba(99, 102, 241, 0.16)",
                borderColor: "rgba(129, 140, 248, 0.6) !important",
                "&:hover": {
                  bgcolor: "rgba(99, 102, 241, 0.22)",
                },
              },
            },
          }}
        >
          {IPO_ORDER.map((id) => {
            const item = IPO_CONFIGS[id];
            const itemLatest = getLatestActual(item.actuals.closes);
            const pctVsIpo = itemLatest
              ? ((itemLatest.close - item.ipoPrice) / item.ipoPrice) * 100
              : null;
            const isGain = pctVsIpo !== null && pctVsIpo >= 0;
            return (
              <ToggleButton key={id} value={id}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    flexWrap: "wrap",
                  }}
                >
                  <Box>
                    <Typography
                      variant="subtitle1"
                      sx={{
                        fontWeight: 800,
                        lineHeight: 1.2,
                        color: "text.primary",
                      }}
                    >
                      {item.ticker}{" "}
                      <Box
                        component="span"
                        sx={{ fontWeight: 500, color: "text.secondary" }}
                      >
                        · {item.companyName}
                      </Box>
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      IPO {item.ipoDate} @ ${item.ipoPrice}
                    </Typography>
                  </Box>
                  {itemLatest && (
                    <Chip
                      size="small"
                      label={`$${itemLatest.close.toFixed(2)} (${isGain ? "+" : ""}${pctVsIpo.toFixed(1)}%)`}
                      sx={{
                        fontWeight: 700,
                        bgcolor: isGain
                          ? "rgba(52, 211, 153, 0.12)"
                          : "rgba(248, 113, 113, 0.12)",
                        color: isGain ? "#34d399" : "#f87171",
                        border: `1px solid ${isGain ? "rgba(52, 211, 153, 0.35)" : "rgba(248, 113, 113, 0.35)"}`,
                      }}
                    />
                  )}
                </Box>
              </ToggleButton>
            );
          })}
        </ToggleButtonGroup>
      </Box>

      {/* ──────── Dashboard Section ──────── */}
      <SectionHeader icon={<ShowChartIcon />}>
        Interactive {config.ticker} Market Dashboard
      </SectionHeader>

      <Grid container spacing={3} mb={4}>
        {/* Left Column: Inputs & Summary */}
        <Grid size={{ xs: 12, md: 4.5, lg: 3.5 }}>
          <Paper
            sx={{
              p: { xs: 2.5, md: 4 },
              height: "100%",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Typography
              variant="h6"
              gutterBottom
              sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3 }}
            >
              Adjust Parameters
            </Typography>

            <Box mb={3}>
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="baseline"
                flexWrap="wrap"
                gap={1}
              >
                <Typography id="price-slider" gutterBottom>
                  Assumed {config.ticker} Price: <strong>${price}</strong>
                </Typography>
                <Chip
                  label={`Implied Valuation: $${(impliedMarketCapB / 1000).toFixed(2)}T`}
                  size="small"
                  color="primary"
                  variant="outlined"
                />
              </Box>
              <Slider
                value={price}
                onChange={(e, val) => setPrice(val)}
                min={config.priceSlider.min}
                max={config.priceSlider.max}
                step={config.priceSlider.step}
                valueLabelDisplay="auto"
                valueLabelFormat={(v) => `$${v}`}
                aria-labelledby="price-slider"
              />
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  flexWrap: "wrap",
                  mt: 0.5,
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  Applies to dates without a recorded close (future dates);
                  recorded dates use actual closes.
                </Typography>
                {hasActuals && (
                  <Chip
                    label={`As of ${latestActual.date}`}
                    size="small"
                    variant="outlined"
                  />
                )}
                {config.actuals.isSample && (
                  <Chip
                    label="Sample data"
                    size="small"
                    color="warning"
                    variant="outlined"
                  />
                )}
              </Box>
            </Box>

            <Box mb={2}>
              <Typography id="timeline-slider" gutterBottom>
                Date: <strong>{selectedDateStr}</strong>{" "}
                <Chip
                  label={`Trading Day ${safeDayIndex + 1}`}
                  size="small"
                  variant="outlined"
                  sx={{ ml: 0.5, verticalAlign: "middle" }}
                />
                <Chip
                  label={`Day ${calendarDaysSelected}`}
                  size="small"
                  variant="outlined"
                  sx={{ ml: 0.5, verticalAlign: "middle" }}
                />
                {selectedActualClose !== null && (
                  <Chip
                    label={`Actual close: $${selectedActualClose.toFixed(2)}`}
                    size="small"
                    color="info"
                    variant="outlined"
                    sx={{ ml: 0.5, verticalAlign: "middle" }}
                  />
                )}
              </Typography>
              <Slider
                value={safeDayIndex}
                onChange={(e, val) => setDaysSinceIpo(val)}
                min={0}
                max={Math.max(0, chartData.dates.length - 1)}
                step={1}
                aria-labelledby="timeline-slider"
              />
            </Box>

            <Box
              mb={2}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              <FormControlLabel
                control={
                  <Switch
                    checked={floatToggleEnabled}
                    onChange={(e) => setFloatToggleEnabled(e.target.checked)}
                    color="primary"
                  />
                }
                label={
                  <Typography variant="body2">
                    {config.floatToggle.label}
                  </Typography>
                }
              />
              <MuiTooltip
                title={
                  <Box sx={{ p: 0.5 }}>
                    <Typography
                      variant="subtitle2"
                      sx={{ fontWeight: 700, mb: 1, color: "#fff" }}
                    >
                      {config.floatToggle.tooltipTitle}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        color: "rgba(255,255,255,0.85)",
                        fontSize: "0.8rem",
                        lineHeight: 1.4,
                      }}
                    >
                      {config.floatToggle.tooltipBody}
                    </Typography>
                  </Box>
                }
                arrow
                placement="top"
                enterTouchDelay={0}
                slotProps={tooltipSlotProps}
              >
                <InfoOutlinedIcon
                  sx={{
                    fontSize: 16,
                    color: "text.secondary",
                    cursor: "pointer",
                    opacity: 0.8,
                    "&:hover": { opacity: 1 },
                  }}
                />
              </MuiTooltip>
            </Box>

            <Box
              mb={2}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              <FormControlLabel
                control={
                  <Switch
                    checked={sp500ProfitabilityMet}
                    onChange={(e) => setSp500ProfitabilityMet(e.target.checked)}
                    color="primary"
                  />
                }
                label={
                  <Typography variant="body2">
                    Meets S&P 500 Profitability Rule
                  </Typography>
                }
              />
              <MuiTooltip
                title={
                  <Box sx={{ p: 0.5 }}>
                    <Typography
                      variant="subtitle2"
                      sx={{ fontWeight: 700, mb: 1, color: "#fff" }}
                    >
                      S&P 500 Profitability Rule
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        color: "rgba(255,255,255,0.85)",
                        fontSize: "0.8rem",
                        lineHeight: 1.4,
                      }}
                    >
                      To be eligible for S&P 500 inclusion, a company must have
                      positive reported earnings (GAAP) in its most recent
                      quarter, and a positive sum of earnings over its most
                      recent four quarters.
                    </Typography>
                  </Box>
                }
                arrow
                placement="top"
                enterTouchDelay={0}
                slotProps={tooltipSlotProps}
              >
                <InfoOutlinedIcon
                  sx={{
                    fontSize: 16,
                    color: "text.secondary",
                    cursor: "pointer",
                    opacity: 0.8,
                    "&:hover": { opacity: 1 },
                  }}
                />
              </MuiTooltip>
            </Box>

            <Box
              mb={3}
              p={2}
              sx={{
                backgroundColor: "rgba(255, 255, 255, 0.03)",
                borderRadius: 2,
                border: "1px solid rgba(255, 255, 255, 0.05)",
              }}
            >
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
              >
                <Typography variant="body2" color="text.secondary">
                  Computed Public Float
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: "bold" }}>
                  {currentFloat}%
                </Typography>
              </Box>
              <Typography
                variant="caption"
                color="text.secondary"
                display="block"
              >
                {config.listedSharesNote}
              </Typography>
            </Box>

            {/* Total buying summary */}
            <Box
              sx={{
                p: 3,
                borderRadius: 3,
                background:
                  "linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.1) 100%)",
                border: "1px solid rgba(99, 102, 241, 0.25)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 2,
                mt: { xs: 3, md: "auto" },
              }}
            >
              <Box>
                <Typography variant="body1">
                  <strong>Total Est. Passive Buying:</strong>
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Based on {formatMoneyShort(totalBenchmarkedAumB)} total
                  benchmarked assets (ETFs, Mutual Funds, Institutional)
                </Typography>
              </Box>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 800,
                  background:
                    "linear-gradient(135deg, #818cf8 0%, #10b981 50%, #f59e0b 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                {formatMoneyLong(totalForcedBuyingB)}
              </Typography>
            </Box>

            {/* Mark-to-market ledger summary (only once actuals exist) */}
            {hasAnyLedger && (
              <Box
                sx={{
                  p: 3,
                  borderRadius: 3,
                  background:
                    totalMarkToMarketB >= 0
                      ? "linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(16, 185, 129, 0.03) 100%)"
                      : "linear-gradient(135deg, rgba(248, 113, 113, 0.1) 0%, rgba(248, 113, 113, 0.03) 100%)",
                  border: `1px solid ${totalMarkToMarketB >= 0 ? "rgba(16, 185, 129, 0.25)" : "rgba(248, 113, 113, 0.25)"}`,
                  display: "flex",
                  flexDirection: "column",
                  gap: 1,
                  mt: 2,
                }}
              >
                <Box
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                  flexWrap="wrap"
                  gap={2}
                >
                  <Typography variant="body1">
                    <strong>
                      Passive Investors&apos; Mark-to-Market Since Inclusion
                    </strong>
                  </Typography>
                  <Box sx={{ textAlign: "right" }}>
                    <Typography
                      variant="h4"
                      sx={{
                        fontWeight: 800,
                        color: totalMarkToMarketB >= 0 ? "#34d399" : "#f87171",
                        lineHeight: 1.2,
                      }}
                    >
                      {totalMarkToMarketB >= 0 ? "+" : "-"}
                      {formatMoneyLong(Math.abs(totalMarkToMarketB))}
                    </Typography>
                    {totalPercentChange !== null && (
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 700,
                          color:
                            totalMarkToMarketB >= 0 ? "#34d399" : "#f87171",
                        }}
                      >
                        {totalPercentChange >= 0 ? "+" : "-"}
                        {Math.abs(totalPercentChange).toFixed(1)}% on{" "}
                        {formatMoneyLong(totalDeployedB)} deployed
                      </Typography>
                    )}
                  </Box>
                </Box>
                <Typography variant="caption" color="text.secondary">
                  {disclosedFundNames.length > 0
                    ? `Mark-to-market on each fund's own disclosed inclusion-day position where available (${disclosedFundNames.join(", ")} initial buys), modeled from index weight formulas thereafter.`
                    : "Mark-to-market modeled from index weight formulas at each execution close."}{" "}
                  Assumes those shares are still held — creations, redemptions,
                  and rebalancing are not modeled — and is not audited fund NAV.
                </Typography>
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Right Column: ETF Weights & Cards */}
        <Grid
          size={{ xs: 12, md: 7.5, lg: 8.5 }}
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 3,
            minWidth: 0,
            width: "100%",
          }}
        >
          <Paper
            sx={{
              p: 3,
              minHeight: { xs: 450, sm: 400, md: 350 },
              border: "1px solid rgba(255, 255, 255, 0.08)",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Box sx={{ flexGrow: 1, position: "relative", width: "100%" }}>
              <Line
                key={`etf-${activeTicker}`}
                data={etfData}
                options={etfOptions}
                plugins={CHART_PLUGINS}
              />
            </Box>
          </Paper>

          {/* Individual ETF Weight Breakdown */}
          <Box>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
              Individual ETF Weight Breakdown on {formatDate(selectedDateStr)}
            </Typography>
            <Grid container spacing={2}>
              {INDEX_BENCHMARKS.map((benchmark) => {
                const weightPct = weightByBenchmarkOnSelected[benchmark.id];
                const isIncluded = weightPct > 0;
                const forcedBuyingB = forcedBuyingByBenchmark[benchmark.id];
                const ledger = ledgersById[benchmark.id];
                const isInclusionPast = Boolean(ledger);
                const inc = config.inclusions[benchmark.id];
                const accentColor = CHART_COLORS[benchmark.colorKey].border;

                return (
                  <Grid key={benchmark.id} size={{ xs: 12, sm: 6, md: 3 }}>
                    <Card
                      variant="outlined"
                      sx={{
                        height: "100%",
                        borderColor: isIncluded
                          ? benchmark.cardBorderColor
                          : "rgba(255,255,255,0.08)",
                        background: isIncluded
                          ? benchmark.cardGradient
                          : "transparent",
                        transition: "all 0.3s ease",
                        "&:hover": {
                          transform: "none",
                        },
                      }}
                    >
                      <CardContent>
                        <Typography
                          variant="overline"
                          color="text.secondary"
                          sx={{ letterSpacing: 1.2 }}
                        >
                          {benchmark.shortLabel}
                        </Typography>
                        <Typography
                          variant="h4"
                          sx={{
                            color: isIncluded ? accentColor : "text.disabled",
                            fontWeight: 700,
                            my: 0.5,
                          }}
                        >
                          {isIncluded ? `${weightPct.toFixed(3)}%` : "0.000%"}
                        </Typography>
                        <Divider sx={{ my: 1.5 }} />
                        <Typography variant="body2" color="text.secondary">
                          Benchmarked Assets:{" "}
                          <strong>{formatMoneyShort(benchmark.aumB)}</strong>
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mt: 0.5 }}
                        >
                          {isInclusionPast
                            ? "Est. Position Value"
                            : "Forced Buying"}
                          :{" "}
                          <strong>
                            {isIncluded
                              ? formatMoneyShort(forcedBuyingB)
                              : "$0M"}
                          </strong>
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mt: 0.5 }}
                        >
                          Example Funds:{" "}
                          <strong>{benchmark.exampleFunds}</strong>
                        </Typography>
                        <LedgerBlock ledger={ledger} />
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 0.5,
                            mt: 0.5,
                          }}
                        >
                          <Typography variant="body2" color="text.secondary">
                            Inclusion: <strong>{inc.inclusionLabel}</strong>
                          </Typography>
                          <MuiTooltip
                            title={
                              <Box sx={{ p: 0.5 }}>
                                <Typography
                                  variant="subtitle2"
                                  sx={{
                                    fontWeight: 700,
                                    mb: 1,
                                    color: "#fff",
                                  }}
                                >
                                  {benchmark.name}
                                </Typography>
                                <Typography
                                  variant="body2"
                                  sx={{
                                    color: "rgba(255,255,255,0.85)",
                                    fontSize: "0.8rem",
                                  }}
                                >
                                  <strong>Inclusion Rule:</strong>{" "}
                                  {inc.inclusionRule}
                                </Typography>
                              </Box>
                            }
                            arrow
                            placement="top"
                            enterTouchDelay={0}
                            slotProps={tooltipSlotProps}
                          >
                            <InfoOutlinedIcon
                              sx={{
                                fontSize: 16,
                                color: "text.secondary",
                                cursor: "pointer",
                                opacity: 0.8,
                                "&:hover": { opacity: 1 },
                              }}
                            />
                          </MuiTooltip>
                        </Box>
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 0.5,
                            mt: 0.5,
                          }}
                        >
                          <Typography variant="body2" color="text.secondary">
                            Weighting Rules
                          </Typography>
                          <MuiTooltip
                            title={
                              <Box sx={{ p: 0.5 }}>
                                <Typography
                                  variant="subtitle2"
                                  sx={{
                                    fontWeight: 700,
                                    mb: 1,
                                    color: "#fff",
                                  }}
                                >
                                  {benchmark.name}
                                </Typography>
                                <Typography
                                  variant="body2"
                                  sx={{
                                    color: "rgba(255,255,255,0.85)",
                                    fontSize: "0.8rem",
                                  }}
                                >
                                  <strong>Weighting Rule:</strong>{" "}
                                  {benchmark.weightingRule}
                                </Typography>
                              </Box>
                            }
                            arrow
                            placement="top"
                            enterTouchDelay={0}
                            slotProps={tooltipSlotProps}
                          >
                            <InfoOutlinedIcon
                              sx={{
                                fontSize: 16,
                                color: "text.secondary",
                                cursor: "pointer",
                                opacity: 0.8,
                                "&:hover": { opacity: 1 },
                              }}
                            />
                          </MuiTooltip>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          </Box>
        </Grid>
      </Grid>

      {/* ──────── Float Dynamics Section ──────── */}
      <SectionHeader icon={<ShowChartIcon />}>
        {config.ticker} Float Dynamics Over Time
      </SectionHeader>

      <Paper
        sx={{
          p: 3,
          minHeight: { xs: 450, sm: 400, md: 350 },
          border: "1px solid rgba(255, 255, 255, 0.08)",
          display: "flex",
          flexDirection: "column",
          mb: 4,
        }}
      >
        <Box sx={{ flexGrow: 1, position: "relative", width: "100%" }}>
          <Line
            key={`float-${activeTicker}`}
            data={floatChartData}
            options={floatChartOptions}
            plugins={CHART_PLUGINS}
          />
        </Box>
      </Paper>

      {/* ──────── Timeline ──────── */}
      <SectionHeader icon={<TimelineIcon />}>
        Key Milestone Timeline
      </SectionHeader>

      <Box sx={{ position: "relative", pl: { xs: 3, md: 5 }, pb: 2 }}>
        {/* Vertical connecting line */}
        <Box
          sx={{
            position: "absolute",
            left: { xs: 14, md: 22 },
            top: 8,
            bottom: 8,
            width: 2,
            background:
              "linear-gradient(180deg, rgba(99,102,241,0.5) 0%, rgba(168,85,247,0.3) 100%)",
            borderRadius: 1,
          }}
        />

        {timelineItems.map((item, index) =>
          item.isToday ? (
            <Box
              key="today-divider"
              sx={{
                position: "relative",
                mb: 2,
                display: "flex",
                alignItems: "center",
                gap: 1.5,
              }}
            >
              <Box
                sx={{
                  position: "absolute",
                  left: { xs: -15, md: -23 },
                  width: 12,
                  height: 12,
                  borderRadius: "50%",
                  bgcolor: "#f8fafc",
                  boxShadow: "0 0 8px rgba(248, 250, 252, 0.8)",
                  zIndex: 1,
                }}
              />
              <Divider
                sx={{ flexGrow: 1, borderColor: "rgba(248,250,252,0.3)" }}
              />
              <Chip
                label={`Today — ${formatDate(item.date)}`}
                size="small"
                sx={{
                  fontWeight: 700,
                  bgcolor: "rgba(248, 250, 252, 0.12)",
                  color: "#f8fafc",
                  border: "1px solid rgba(248, 250, 252, 0.4)",
                }}
              />
              <Divider
                sx={{ flexGrow: 1, borderColor: "rgba(248,250,252,0.3)" }}
              />
            </Box>
          ) : (
            <Box
              key={`${activeTicker}-${item.date}-${index}`}
              sx={{
                position: "relative",
                mb: 2,
                transition: "transform 0.2s ease",
                "&:hover": { transform: "translateX(4px)" },
              }}
            >
              <Box
                sx={{
                  position: "absolute",
                  left: { xs: -15, md: -23 },
                  top: 18,
                  width: 12,
                  height: 12,
                  borderRadius: "50%",
                  bgcolor: eventColor(item.type),
                  boxShadow: `0 0 8px ${eventColor(item.type)}`,
                  zIndex: 1,
                }}
              />

              <Paper
                sx={{
                  p: 2,
                  bgcolor: item.isPast
                    ? "rgba(52, 211, 153, 0.05)"
                    : eventBg(item.type),
                  border: item.isPast
                    ? "1px solid rgba(52, 211, 153, 0.25)"
                    : `1px solid ${eventColor(item.type)}22`,
                  transition: "border-color 0.2s ease",
                  "&:hover": {
                    borderColor: item.isPast
                      ? "rgba(52, 211, 153, 0.5)"
                      : `${eventColor(item.type)}55`,
                  },
                }}
              >
                <Box
                  display="flex"
                  alignItems="center"
                  gap={1}
                  mb={0.5}
                  flexWrap="wrap"
                >
                  {item.isPast ? (
                    <CheckCircleIcon sx={{ color: "#34d399", fontSize: 22 }} />
                  ) : (
                    <EventIcon type={item.type} />
                  )}
                  <Chip
                    label={item.date}
                    size="small"
                    sx={{
                      fontWeight: 600,
                      bgcolor: item.isPast
                        ? "rgba(52, 211, 153, 0.15)"
                        : `${eventColor(item.type)}18`,
                      color: item.isPast ? "#34d399" : eventColor(item.type),
                      border: item.isPast
                        ? "1px solid rgba(52, 211, 153, 0.4)"
                        : `1px solid ${eventColor(item.type)}33`,
                    }}
                  />
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    {item.title}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  {item.description}
                </Typography>
                {item.isPast &&
                  (() => {
                    const eventClose = getActualClose(
                      item.date,
                      config.actuals.closes,
                    );
                    if (eventClose === null || !latestActual) return null;
                    const returnSincePct =
                      ((latestActual.close - eventClose) / eventClose) * 100;
                    return (
                      <Typography
                        variant="body2"
                        sx={{
                          mt: 1,
                          fontWeight: 600,
                          color: returnSincePct >= 0 ? "#34d399" : "#f87171",
                        }}
                      >
                        Closed at ${eventClose.toFixed(2)} ·{" "}
                        {returnSincePct >= 0 ? "+" : ""}
                        {returnSincePct.toFixed(1)}% to date
                      </Typography>
                    );
                  })()}
              </Paper>
            </Box>
          ),
        )}
      </Box>

      <Box mt={4}>
        <Alert severity="info" sx={{ borderRadius: 2 }}>
          <Typography variant="body2" component="div">
            <strong>Key Assumptions ({config.ticker}):</strong>
            <ol
              style={{ marginTop: "8px", marginBottom: 0, paddingLeft: "20px" }}
            >
              {config.assumptions.map((assumption, idx) => (
                <li
                  key={assumption.title}
                  style={{
                    marginBottom:
                      idx < config.assumptions.length - 1 ? "4px" : 0,
                  }}
                >
                  <strong>{assumption.title}:</strong> {assumption.body}
                </li>
              ))}
            </ol>
          </Typography>
        </Alert>
      </Box>
    </Box>
  );
};
