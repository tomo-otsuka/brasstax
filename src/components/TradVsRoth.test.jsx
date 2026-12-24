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

    expect(screen.getByText(/in 100 years/i)).toBeInTheDocument();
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
    expect(screen.getByText(/Roth comes out ahead/i)).toBeInTheDocument();

    fireEvent.change(futureRateInput, { target: { value: "12" } });
    expect(
      screen.getByText(/Traditional comes out ahead/i),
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
    expect(screen.getByLabelText("Current tax rate (%)")).toHaveValue(35);
    expect(screen.getByLabelText("Future tax rate (%)")).toHaveValue(12);
  });

  test("asks whether you're at the limit and drops the brokerage account if not", () => {
    render(
      <TradVsRoth
        searchParams={
          new URLSearchParams("taxInputMode=rate&currentRate=24&futureRate=24")
        }
        setSearchParams={jest.fn()}
      />,
    );
    expect(screen.getByText(/Roth comes out ahead/)).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("switch", { name: "I'm contributing the maximum" }),
    );
    expect(screen.getByText("Both come out the same")).toBeInTheDocument();
    expect(
      screen.queryByLabelText("Capital gains tax rate (%)"),
    ).not.toBeInTheDocument();
  });

  test("estimates the capital gains rate until one is typed in", () => {
    render(
      <TradVsRoth
        searchParams={new URLSearchParams()}
        setSearchParams={jest.fn()}
      />,
    );
    const field = screen.getByLabelText("Capital gains tax rate (%)");
    expect(field).toHaveValue(0);
    fireEvent.change(field, { target: { value: "20" } });
    expect(field).toHaveValue(20);
    fireEvent.click(
      screen.getByRole("button", { name: "Use the estimated rate" }),
    );
    expect(field).toHaveValue(0);
  });

  test("includes state tax from a shared link", () => {
    render(
      <TradVsRoth
        searchParams={
          new URLSearchParams("currentState=california&retirementState=texas")
        }
        setSearchParams={jest.fn()}
      />,
    );
    expect(screen.getByText("31.3%")).toBeInTheDocument();
    expect(screen.getByText("12.0%")).toBeInTheDocument();
  });

  test("warns about IRA limits, but not for a plan at work", () => {
    const { unmount } = render(
      <TradVsRoth
        searchParams={
          new URLSearchParams("currentIncome=200000&investmentAmount=9000")
        }
        setSearchParams={jest.fn()}
      />,
    );
    expect(screen.getAllByRole("alert").map((a) => a.textContent)).toEqual([
      expect.stringMatching(/\$9,000 is over the 2026 limit of \$7,500/),
      expect.stringMatching(/too high to put money directly in a Roth IRA/),
      expect.stringMatching(/you can't deduct a Traditional IRA/),
    ]);
    unmount();

    render(
      <TradVsRoth
        searchParams={
          new URLSearchParams(
            "currentIncome=200000&investmentAmount=9000&accountType=401k",
          )
        }
        setSearchParams={jest.fn()}
      />,
    );
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
