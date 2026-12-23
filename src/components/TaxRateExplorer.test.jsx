import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { TaxRateExplorer } from "./TaxRateExplorer";

jest.mock("react-chartjs-2", () => ({
  Line: () => null,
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

    expect(screen.getByText("0.0% of income")).toBeInTheDocument();
    expect(screen.getByText(/\$184,500 in wages/i)).toBeInTheDocument();
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();
  });

  test("shows capital gains tax, and its next-dollar rate when switched to gains", () => {
    const setSearchParams = jest.fn();
    render(
      <TaxRateExplorer
        searchParams={new URLSearchParams()}
        setSearchParams={setSearchParams}
        showSnackbar={jest.fn()}
      />,
    );
    const gainsRow = (cents) =>
      screen.getByRole("row", {
        name: new RegExp(`^Capital gains \\$9,400 ${cents}¢$`),
      });
    // $50,000 at 15% plus 3.8% NIIT, which extra wages do not change
    expect(gainsRow("0.0")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Long-term gains" }));
    expect(gainsRow("18.8")).toBeInTheDocument();
    expect(setSearchParams).toHaveBeenCalled();
  });
});
