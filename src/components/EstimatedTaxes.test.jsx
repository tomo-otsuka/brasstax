import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { EstimatedTaxes } from "./EstimatedTaxes";

describe("EstimatedTaxes Component", () => {
  test("computes Q1 annualized tax payment and handles California $1M safe harbor rule", () => {
    const searchParams = new URLSearchParams({
      jurisdiction: "california",
      filingStatus: "single",
      timePeriod: "0",
      ordinaryIncome: "300000",
      includePriorYearCalculation: "true",
      priorYearAgi: "100000",
      priorYearTax: "5000",
    });

    render(
      <EstimatedTaxes
        searchParams={searchParams}
        setSearchParams={jest.fn()}
        showSnackbar={jest.fn()}
      />,
    );

    // 300k * 4 = $1.2M annualized income >= $1M CA threshold -> prior-year safe harbor disallowed
    expect(
      screen.getByText(/California doesn't allow the prior-year safe harbor/i),
    ).toBeInTheDocument();
  });

  test("toggles prior year safe harbor and resists invalid URL parameters", () => {
    const searchParams = new URLSearchParams({
      timePeriod: "99",
      ordinaryIncome: "abc",
      filingStatus: "invalid",
    });
    const setSearchParams = jest.fn();

    render(
      <EstimatedTaxes
        searchParams={searchParams}
        setSearchParams={setSearchParams}
        showSnackbar={jest.fn()}
      />,
    );

    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();
    expect(screen.getByText("0.00%")).toBeInTheDocument();

    const checkbox = screen.getByRole("checkbox", {
      name: /Compare with last year's tax/i,
    });
    fireEvent.click(checkbox);

    expect(setSearchParams).toHaveBeenCalledTimes(1);
    const [nextParams] = setSearchParams.mock.calls[0];
    expect(nextParams.get("includePriorYearCalculation")).toBe("true");
  });

  test("shows nothing due when withholding exceeds the requirement", () => {
    render(
      <EstimatedTaxes
        searchParams={
          new URLSearchParams("ordinaryIncome=10000&withholding=9000")
        }
        setSearchParams={jest.fn()}
      />,
    );
    expect(screen.getByText("$0.00")).toBeInTheDocument();
    expect(screen.getByText(/^Nothing due/)).toBeInTheDocument();
  });
});
