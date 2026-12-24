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
    // With homeValue=0 and spending=0, property and sales tax are $0, leaving
    // 0.44% of wages for paid leave
    const coloradoRow = screen.getByRole("row", { name: /^Colorado\b/ });
    const cells = within(coloradoRow).getAllByRole("cell");
    expect(cells.map((cell) => cell.textContent)).toEqual([
      "$71", // Total
      "$0", // Income
      "$71", // Payroll
      "$0", // Property
      "$0", // Sales
    ]);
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
    expect(nextParams.get("order")).toBe("desc");
  });

  test("a new column sorts highest first, and a second click reverses it", () => {
    render(
      <StateTaxComparison
        searchParams={new URLSearchParams()}
        setSearchParams={jest.fn()}
        showSnackbar={jest.fn()}
      />,
    );
    const header = (name) => screen.getByRole("columnheader", { name });
    const click = (name) =>
      fireEvent.click(within(header(name)).getByRole("button"));

    click("Sales tax");
    expect(header("Sales tax")).toHaveAttribute("aria-sort", "descending");
    expect(screen.getAllByRole("rowheader")[0]).toHaveTextContent("Louisiana");
    click("Sales tax");
    expect(header("Sales tax")).toHaveAttribute("aria-sort", "ascending");
    click("State");
    expect(screen.getAllByRole("rowheader")[0]).toHaveTextContent("Alabama");
  });

  test("the filing status menu is named by its label", () => {
    render(
      <StateTaxComparison
        searchParams={new URLSearchParams()}
        setSearchParams={jest.fn()}
        showSnackbar={jest.fn()}
      />,
    );
    expect(
      screen.getByRole("combobox", { name: /Filing status/ }),
    ).toBeInTheDocument();
  });
});
