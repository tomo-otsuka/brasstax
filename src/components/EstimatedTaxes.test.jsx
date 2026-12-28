import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { EstimatedTaxes } from "./EstimatedTaxes";

const renderPage = (query, setSearchParams = jest.fn()) => {
  render(
    <EstimatedTaxes
      searchParams={new URLSearchParams(query)}
      setSearchParams={setSearchParams}
      showSnackbar={jest.fn()}
    />,
  );
  return { setSearchParams };
};

describe("EstimatedTaxes Component", () => {
  test("explains California's $1M safe harbor rule", () => {
    // 300k * 4 = $1.2M annualized income >= $1M CA threshold
    renderPage(
      "jurisdiction=california&timePeriod=0&ordinaryIncome=300000&includePriorYearCalculation=true&priorYearAgi=100000&priorYearTax=5000",
    );
    expect(
      screen.getByText(/California doesn't allow the prior-year safe harbor/i),
    ).toBeInTheDocument();
  });

  test("asks for last year's numbers and resists invalid URL parameters", () => {
    const { setSearchParams } = renderPage(
      "timePeriod=99&ordinaryIncome=abc&filingStatus=invalid",
    );
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();
    expect(screen.getByText("0.00%")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("checkbox", { name: /Compare with last year's tax/i }),
    );
    expect(setSearchParams).toHaveBeenCalledTimes(1);
    expect(
      setSearchParams.mock.calls[0][0].get("includePriorYearCalculation"),
    ).toBe("true");
    expect(
      screen.getByText("Enter last year's AGI and total tax to compare them."),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Last year's total tax")).toHaveValue(null);
  });

  test("shows nothing due when payments exceed the requirement", () => {
    renderPage("ordinaryIncome=10000&withholding=9000");
    expect(screen.getByText("$0.00")).toBeInTheDocument();
    expect(screen.getAllByText(/^Nothing due: you've paid/)).not.toHaveLength(
      0,
    );
  });

  test("shows the state's due date", () => {
    renderPage("jurisdiction=virginia&timePeriod=0&ordinaryIncome=50000");
    expect(screen.getByText("Payment due May 1, 2026")).toBeInTheDocument();
  });

  test("says why nothing is due in a state with no income tax", () => {
    renderPage("jurisdiction=texas&ordinaryIncome=50000");
    expect(
      screen.getByText(/Texas has no state income tax/),
    ).toBeInTheDocument();
    expect(screen.queryByText(/^Payment due/)).not.toBeInTheDocument();
  });

  describe("on December 24, 2026", () => {
    beforeEach(() => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date(2026, 11, 24));
    });
    afterEach(() => jest.useRealTimers());

    test("opens on the next payment and keeps it in links", () => {
      const { setSearchParams } = renderPage("");
      expect(
        screen.getByText("Payment due January 15, 2027"),
      ).toBeInTheDocument();
      fireEvent.change(screen.getByLabelText("Wages"), {
        target: { value: "5000" },
      });
      expect(setSearchParams.mock.calls[0][0].get("timePeriod")).toBe("3");
      expect(setSearchParams.mock.calls[0][0].get("year")).toBe("2026");
    });

    test("switches to 2027 and keeps the period in the link", () => {
      const { setSearchParams } = renderPage("");
      fireEvent.click(screen.getByRole("button", { name: "2027" }));
      expect(
        screen.getByText("Payment due January 18, 2028"),
      ).toBeInTheDocument();
      expect(setSearchParams.mock.calls[0][0].toString()).toBe(
        "year=2027&timePeriod=3",
      );
    });

    test("opens older links without a period on the first one", () => {
      renderPage("ordinaryIncome=50000");
      expect(
        screen.getByText("Payment due April 15, 2026"),
      ).toBeInTheDocument();
    });
  });

  test("takes off the age 65 deductions", () => {
    const { setSearchParams } = renderPage("otherIncome=60000&timePeriod=3");
    fireEvent.click(screen.getByRole("checkbox", { name: /65 or older/ }));
    expect(setSearchParams.mock.calls[0][0].get("over65")).toBe("1");
    expect(screen.getByText("-$24,150")).toBeInTheDocument();
  });

  test("offers local tax only where the state collects it", () => {
    renderPage(
      "jurisdiction=maryland&ordinaryIncome=100000&timePeriod=3&city=maryland-howard",
    );
    expect(screen.getByLabelText("County tax")).toHaveTextContent(
      "Howard County",
    );
    expect(screen.getByText("Howard County Tax")).toBeInTheDocument();
    expect(screen.queryByText(/isn't included/)).not.toBeInTheDocument();
  });

  test("asks about age only where it changes the tax", () => {
    renderPage("jurisdiction=georgia&otherIncome=60000&timePeriod=3&over65=1");
    expect(screen.getByLabelText(/65 or older by/)).toBeChecked();
    cleanup();
    renderPage("jurisdiction=new-york&otherIncome=60000&timePeriod=3");
    expect(screen.queryByText(/65 or older by/)).not.toBeInTheDocument();
  });

  test("leaves out cities that collect their own tax", () => {
    renderPage("jurisdiction=pennsylvania&ordinaryIncome=100000");
    expect(screen.queryByLabelText(/City tax/)).not.toBeInTheDocument();
    expect(screen.getByText(/isn't included/)).toBeInTheDocument();
  });
});
