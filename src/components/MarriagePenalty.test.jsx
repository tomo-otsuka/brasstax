import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { MarriagePenalty } from "./MarriagePenalty";

jest.mock("react-chartjs-2", () => ({
  Bar: () => null,
}));

describe("MarriagePenalty Component", () => {
  test("preserves zero income for single-earner couple and shows Marriage Bonus", () => {
    const searchParams = new URLSearchParams({
      ordinaryIncome1: "150000",
      shortTermCapitalGains1: "0",
      longTermCapitalGains1: "0",
      ordinaryIncome2: "0",
      shortTermCapitalGains2: "0",
      longTermCapitalGains2: "0",
      selectedState: "texas",
    });

    render(
      <MarriagePenalty
        searchParams={searchParams}
        setSearchParams={jest.fn()}
        showSnackbar={jest.fn()}
      />,
    );

    expect(screen.getByText("Marriage bonus")).toBeInTheDocument();
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();
    // Savings are shown as -$X, never $-X.
    expect(screen.getAllByText(/^-\$[\d,]+$/).length).toBeGreaterThan(0);
    expect(screen.queryByText(/\$-/)).not.toBeInTheDocument();
  });

  test("shows Marriage Penalty for high-earning dual-income couple and switches to MFS tab", () => {
    const searchParams = new URLSearchParams({
      ordinaryIncome1: "400000",
      shortTermCapitalGains1: "0",
      longTermCapitalGains1: "0",
      ordinaryIncome2: "400000",
      shortTermCapitalGains2: "0",
      longTermCapitalGains2: "0",
      selectedState: "california",
    });

    render(
      <MarriagePenalty
        searchParams={searchParams}
        setSearchParams={jest.fn()}
        showSnackbar={jest.fn()}
      />,
    );

    expect(screen.getByText("Marriage penalty")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("tab", {
        name: /Filing jointly vs separately/i,
      }),
    );

    expect(
      screen.getByText(/What filing separately can cost you/i),
    ).toBeInTheDocument();
  });

  test("reports no difference when both ways of filing cost the same", () => {
    render(
      <MarriagePenalty
        searchParams={
          new URLSearchParams(
            "ordinaryIncome1=50000&ordinaryIncome2=50000&shortTermCapitalGains1=0&longTermCapitalGains1=0&selectedState=texas",
          )
        }
        setSearchParams={jest.fn()}
      />,
    );
    expect(screen.getByText("No penalty or bonus")).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("tab", { name: /Filing jointly vs separately/ }),
    );
    expect(
      screen.getByText("Both ways of filing cost the same"),
    ).toBeInTheDocument();
  });

  test("opens the tab named in the link and explains shared income", () => {
    const setSearchParams = jest.fn();
    render(
      <MarriagePenalty
        searchParams={new URLSearchParams("tab=separate&selectedState=texas")}
        setSearchParams={setSearchParams}
      />,
    );
    expect(
      screen.getByText(/Yours is a community property state/),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "Married vs single" }));
    expect(setSearchParams.mock.lastCall[0].get("tab")).toBe("single");
  });

  test("leaves taxes that are $0 both ways out of the table", () => {
    render(
      <MarriagePenalty
        searchParams={new URLSearchParams("selectedState=florida")}
        setSearchParams={jest.fn()}
      />,
    );
    expect(screen.getByText("Federal Income Tax")).toBeInTheDocument();
    expect(screen.queryByText("Florida Income Tax")).not.toBeInTheDocument();
    expect(
      screen.queryByText("Net Investment Income Tax"),
    ).not.toBeInTheDocument();
  });
});
