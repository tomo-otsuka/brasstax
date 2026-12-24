import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { Prop13Analysis } from "./Prop13Analysis";

jest.mock("react-chartjs-2", () => ({
  Line: () => null,
}));

describe("Prop13Analysis Component", () => {
  test("toggling commercial loophole switch updates loopholeClosed and reassesses tax", () => {
    const searchParams = new URLSearchParams({
      mode: "loophole",
      loopholeClosed: "false",
    });
    const setSearchParams = jest.fn();

    const { rerender } = render(
      <Prop13Analysis
        searchParams={searchParams}
        setSearchParams={setSearchParams}
        showSnackbar={jest.fn()}
      />,
    );

    expect(screen.getByText("Open")).toBeInTheDocument();
    expect(screen.getByText(/1\.00% vs 0\.49%/i)).toBeInTheDocument();

    const loopholeSwitch = screen.getByRole("switch");
    expect(loopholeSwitch).toBeChecked();

    fireEvent.click(loopholeSwitch);

    expect(setSearchParams).toHaveBeenCalledTimes(1);
    const [nextParams] = setSearchParams.mock.calls[0];
    expect(nextParams.get("loopholeClosed")).toBe("true");

    rerender(
      <Prop13Analysis
        searchParams={nextParams}
        setSearchParams={setSearchParams}
        showSnackbar={jest.fn()}
      />,
    );

    expect(screen.getByText("Closed")).toBeInTheDocument();
    expect(screen.getAllByText("$100,000.00")).toHaveLength(2);
    expect(
      screen.getByText(/the same as the recent buyer/i),
    ).toBeInTheDocument();
  });

  const renderWith = (params) =>
    render(
      <Prop13Analysis
        searchParams={new URLSearchParams(params)}
        setSearchParams={jest.fn()}
        showSnackbar={jest.fn()}
      />,
    );

  test("shows an edited example as Custom and keeps the numbers", () => {
    renderWith({});
    expect(screen.getByRole("combobox")).toHaveTextContent("Recent home buyer");
    fireEvent.change(screen.getByLabelText("Purchase price"), {
      target: { value: "700,000" },
    });
    expect(screen.getByRole("combobox")).toHaveTextContent("Custom");
    expect(screen.getByLabelText("Purchase price")).toHaveValue("700,000");
    expect(screen.getByLabelText("Current market value")).toHaveValue(
      "1,500,000",
    );
  });

  test("drops cents from a pasted amount", () => {
    renderWith({});
    fireEvent.change(screen.getByLabelText("Purchase price"), {
      target: { value: "$1,200,000.50" },
    });
    expect(screen.getByLabelText("Purchase price")).toHaveValue("1,200,000");
  });

  test("asks for values instead of showing results when one is empty", () => {
    renderWith({ currentValue: "0" });
    expect(screen.getByText(/Enter a purchase price/)).toBeInTheDocument();
    expect(screen.queryByText("You overpay")).not.toBeInTheDocument();
  });

  test("explains the missing chart for a purchase this year", () => {
    renderWith({ persona: "youngFirstTimeBuyer" });
    expect(screen.getByText(/no history to chart yet/)).toBeInTheDocument();
    expect(screen.getByText("You overpay")).toBeInTheDocument();
  });
});
