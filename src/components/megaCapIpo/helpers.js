import { getLatestActual } from "../../data/ipoActuals";
import {
  IPO_CONFIGS,
  generateTradingDates,
  getTodayIndex,
} from "../../data/ipoConfigs";

// Thresholds are where the smaller unit would round up to 1000.
const formatBillions = (valInB, { trillion, billion, million }) => {
  if (valInB >= 999.995) return `$${(valInB / 1000).toFixed(1)}${trillion}`;
  if (valInB >= 0.9995) return `$${valInB.toFixed(2)}${billion}`;
  return `$${(valInB * 1000).toFixed(0)}${million}`;
};

export const formatMoneyShort = (valInB) =>
  formatBillions(valInB, { trillion: "T", billion: "B", million: "M" });

export const formatMoneyLong = (valInB) =>
  formatBillions(valInB, {
    trillion: " Trillion",
    billion: " Billion",
    million: " Million",
  });

export const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
};

export const clampPrice = (value, { min, max }) =>
  Math.min(max, Math.max(min, value));

export const getDefaultPriceForConfig = (config) => {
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

export const resolveTickerId = (rawTicker) => {
  const normalized = rawTicker ? rawTicker.toLowerCase() : "";
  return IPO_CONFIGS[normalized] ? normalized : "spcx";
};

export const readParamForTicker = (key, tickerId, routerParams) => {
  const fromRouter = routerParams?.get(key);
  if (fromRouter !== null && fromRouter !== undefined) return fromRouter;
  if (tickerId === "spcx") {
    return new URLSearchParams(window.location.search).get(key);
  }
  return null;
};

export const hydrateStateFromParams = (tickerId, routerParams) => {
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
