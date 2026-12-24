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

  test("gives each spouse their own Social Security cap on a joint return", () => {
    // Checks the tax, then returns how many spouse wage fields there are
    const spouseFieldsWithTax = (amount, params) => {
      const { unmount } = render(
        <TaxRateExplorer
          searchParams={new URLSearchParams(params)}
          setSearchParams={jest.fn()}
          showSnackbar={jest.fn()}
        />,
      );
      expect(
        screen.getByRole("row", { name: `Payroll ${amount} 7.7¢` }),
      ).toBeInTheDocument();
      const spouseFields = screen.queryAllByLabelText("Spouse's wages");
      unmount();
      return spouseFields.length;
    };
    const wages = {
      ordinaryIncome: "150000",
      spouseWages: "90000",
      selectedState: "texas",
    };
    // 240,000 * 7.65%, with neither spouse over the cap
    expect(
      spouseFieldsWithTax("$18,360", {
        ...wages,
        filingStatus: "married-filing-jointly",
      }),
    ).toBe(1);
    // A single filer's leftover spouse wages don't count
    expect(
      spouseFieldsWithTax("$11,475", { ...wages, filingStatus: "single" }),
    ).toBe(0);
  });
});
