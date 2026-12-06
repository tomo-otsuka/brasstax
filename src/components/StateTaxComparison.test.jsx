import React from "react";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { StateTaxComparison } from "./StateTaxComparison";

jest.mock("react-chartjs-2", () => ({
  Bar: () => null,
}));

describe("StateTaxComparison Component", () => {
  test("applies state standard deduction and preserves homeValue=0 from URL", () => {
    const searchParams = new URLSearchParams({
      income: "16100",
      homeValue: "0",
      spending: "0",
    });
    const setSearchParams = jest.fn();

    render(
      <StateTaxComparison
        searchParams={searchParams}
        setSearchParams={setSearchParams}
        showSnackbar={jest.fn()}
      />,
    );

    // Colorado conforms to Federal $16,100 standard deduction -> $0 income tax
    // With homeValue=0 and spending=0, property/sales/total tax are all $0
    const coloradoCell = screen.getByText("Colorado");
    const coloradoRow = coloradoCell.closest("tr");
    const cells = within(coloradoRow).getAllByRole("cell");
    expect(cells[0]).toHaveTextContent("$0");
    expect(cells[1]).toHaveTextContent("$0");
    expect(cells[2]).toHaveTextContent("$0");
    expect(cells[3]).toHaveTextContent("$0");
  });

  test("updates order and orderBy atomically when sorting by column", () => {
    const searchParams = new URLSearchParams();
    const setSearchParams = jest.fn();

    render(
      <StateTaxComparison
        searchParams={searchParams}
        setSearchParams={setSearchParams}
        showSnackbar={jest.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Income Tax/i }));

    expect(setSearchParams).toHaveBeenCalledTimes(1);
    const [nextParams] = setSearchParams.mock.calls[0];
    expect(nextParams.get("orderBy")).toBe("incomeTax");
    expect(nextParams.get("order")).toBe("asc");
  });
});
