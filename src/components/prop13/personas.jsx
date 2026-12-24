import React from "react";
import { Store, Home, Business, Calculate } from "@mui/icons-material";

export const PERSONAS = {
  recentHomePurchaser: {
    name: "Recent home buyer",
    icon: <Home />,
    purchasePrice: 1200000,
    purchaseYear: new Date().getFullYear() - 5,
    currentValue: 1500000,
    description: "Bought 5 years ago at close to today's price",
  },
  youngFirstTimeBuyer: {
    name: "First-time buyer",
    icon: <Home />,
    purchasePrice: 800000,
    purchaseYear: new Date().getFullYear(),
    currentValue: 800000,
    description: "Bought this year, taxed on full market value",
  },
  longTimeHomeowner: {
    name: "Long-time homeowner",
    icon: <Home />,
    purchasePrice: 150000,
    purchaseYear: new Date().getFullYear() - 30,
    currentValue: 800000,
    description: "Bought 30 years ago, with increases capped ever since",
  },
  recentCommercialBuyer: {
    name: "Recent commercial buyer",
    icon: <Business />,
    purchasePrice: 10000000,
    purchaseYear: new Date().getFullYear() - 2,
    currentValue: 10000000,
    description: "Bought 2 years ago, taxed on full market value",
  },
  corporateEntityOwner: {
    name: "Corporate owner",
    icon: <Store />,
    purchasePrice: 2000000,
    purchaseYear: new Date().getFullYear() - 45,
    currentValue: 10000000,
    description: "Bought 45 years ago and never reassessed",
  },
  custom: {
    name: "Custom",
    icon: <Calculate />,
    purchasePrice: 500000,
    purchaseYear: new Date().getFullYear() - 10,
    currentValue: 500000,
    description: "Enter your own numbers",
  },
};

export const PERSONA_KEYS = Object.keys(PERSONAS);
