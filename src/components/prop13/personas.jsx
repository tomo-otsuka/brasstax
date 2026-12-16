import React from "react";
import { Store, Home, Business, Calculate } from "@mui/icons-material";

export const PERSONAS = {
  recentHomePurchaser: {
    name: "Recent Home Purchaser",
    icon: <Home />,
    purchasePrice: 1200000,
    purchaseYear: new Date().getFullYear() - 5,
    currentValue: 1500000,
    description: "Bought 5 years ago, carrying the tax burden",
  },
  youngFirstTimeBuyer: {
    name: "Young First-Time Buyer",
    icon: <Home />,
    purchasePrice: 800000,
    purchaseYear: new Date().getFullYear(),
    currentValue: 800000,
    description: "Full market value, no Prop 13 benefit",
  },
  longTimeHomeowner: {
    name: "Long-Time Homeowner",
    icon: <Home />,
    purchasePrice: 150000,
    purchaseYear: new Date().getFullYear() - 30,
    currentValue: 800000,
    description: "Capped growth, decades of Prop 13 protection",
  },
  recentCommercialBuyer: {
    name: "Recent Commercial Buyer",
    icon: <Business />,
    purchasePrice: 2000000,
    purchaseYear: new Date().getFullYear() - 2,
    currentValue: 2000000,
    description: "Full market value, no legacy benefit",
  },
  corporateEntityOwner: {
    name: "Corporate Entity Owner",
    icon: <Store />,
    purchasePrice: 2000000,
    purchaseYear: new Date().getFullYear() - 45,
    currentValue: 10000000,
    description: "Loophole: entity ownership avoids reassessment",
  },
  custom: {
    name: "Custom",
    icon: <Calculate />,
    purchasePrice: 500000,
    purchaseYear: new Date().getFullYear() - 10,
    currentValue: 500000,
    description: "All fields editable",
  },
};

export const PERSONA_KEYS = Object.keys(PERSONAS);
