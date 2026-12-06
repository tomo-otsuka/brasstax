import React from "react";
import { render, screen } from "@testing-library/react";
import { TaxRateExplorer } from "./TaxRateExplorer";

jest.mock("react-chartjs-2", () => ({
  Chart: () => null,
}));

jest.mock("./PresetList", () => ({
  PresetList: () => null,
}));

describe("TaxRateExplorer Component", () => {
  test("renders dynamic 2026 Social Security cap and handles zero total income without NaN", () => {
    const searchParams = new URLSearchParams({
      ordinaryIncome: "0",
      shortTermCapitalGains: "0",
      longTermCapitalGains: "0",
    });

    render(
      <TaxRateExplorer
        searchParams={searchParams}
        setSearchParams={jest.fn()}
        showSnackbar={jest.fn()}
      />,
    );

    expect(screen.getByText("0.00% effective rate")).toBeInTheDocument();
    expect(screen.getByText(/\$184,500 in wages/i)).toBeInTheDocument();
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();
  });
});
