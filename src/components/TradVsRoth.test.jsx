import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { TradVsRoth } from "./TradVsRoth";

jest.mock("react-chartjs-2", () => ({
  Line: () => null,
}));

describe("TradVsRoth Component", () => {
  test("renders default $7,500 contribution analysis and clamps yearsToGrow from URL", () => {
    const searchParams = new URLSearchParams({
      yearsToGrow: "500",
    });

    render(
      <TradVsRoth
        searchParams={searchParams}
        setSearchParams={jest.fn()}
        showSnackbar={jest.fn()}
      />,
    );

    expect(screen.getByText(/After 100 years/i)).toBeInTheDocument();
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();
  });

  test("switches to direct tax rate input mode and compares current vs future rates", () => {
    render(
      <TradVsRoth
        searchParams={new URLSearchParams()}
        setSearchParams={jest.fn()}
        showSnackbar={jest.fn()}
      />,
    );

    fireEvent.click(
      screen.getByRole("switch", { name: /Enter Tax Rates Directly/i }),
    );

    expect(screen.getByLabelText(/Current Tax Rate \(%\)/i)).toHaveValue(24);
    const futureRateInput = screen.getByLabelText(/Future Tax Rate \(%\)/i);
    expect(futureRateInput).toHaveValue(22);
    // At 24% vs 22% with 15% brokerage capital gains drag, Roth slightly edges out Traditional
    expect(
      screen.getByText(/Mathematically Higher Result: Roth/i),
    ).toBeInTheDocument();

    fireEvent.change(futureRateInput, { target: { value: "12" } });
    expect(
      screen.getByText(/Mathematically Higher Result: Traditional/i),
    ).toBeInTheDocument();
  });

  test("reads directly entered tax rates from a shared link", () => {
    render(
      <TradVsRoth
        searchParams={
          new URLSearchParams("taxInputMode=rate&currentRate=35&futureRate=12")
        }
        setSearchParams={jest.fn()}
      />,
    );
    expect(screen.getByLabelText("Current Tax Rate (%)")).toHaveValue(35);
    expect(screen.getByLabelText("Future Tax Rate (%)")).toHaveValue(12);
  });
});
