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
    expect(screen.getByText(/1\.00% vs\. 0\.49%/i)).toBeInTheDocument();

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
    expect(screen.getByText("$100,000.00")).toBeInTheDocument();
    expect(
      screen.getByText(/aligned with recent commercial buyers/i),
    ).toBeInTheDocument();
  });
});
