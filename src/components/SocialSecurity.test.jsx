import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { SocialSecurity } from "./SocialSecurity";

jest.mock("react-chartjs-2", () => ({
  Line: () => null,
  Bar: () => null,
}));

describe("SocialSecurity Component", () => {
  test("renders claiming analyzer, loads 2026 max PIA ($4,152) on Max Earner persona, and shows 2026 solvency tab", () => {
    const searchParams = new URLSearchParams({ persona: "highEarner" });
    render(
      <SocialSecurity
        searchParams={searchParams}
        setSearchParams={jest.fn()}
        showSnackbar={jest.fn()}
      />,
    );

    expect(screen.getByLabelText(/Full monthly benefit/i)).toHaveValue(4152);
    expect(screen.getByText(/^\$4,152/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Trust funds/i }));

    expect(screen.getByText(/2026 Trustees Report/i)).toBeInTheDocument();
    expect(screen.getByText(/4\.42% of taxable payroll/i)).toBeInTheDocument();
  });

  test("each reference tab renders and the tab is written to the URL", () => {
    const setSearchParams = jest.fn();
    render(
      <SocialSecurity
        searchParams={new URLSearchParams()}
        setSearchParams={setSearchParams}
        showSnackbar={jest.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("tab", { name: /Return on taxes paid/i }));
    expect(
      screen.getByRole("heading", { name: /Who gets the most back\?/i }),
    ).toBeInTheDocument();
    expect(setSearchParams.mock.calls.at(-1)[0].get("tab")).toBe("1");

    fireEvent.click(screen.getByRole("tab", { name: /By generation/i }));
    expect(
      screen.getByRole("heading", { name: /How each generation fares/i }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Trust funds/i }));
    expect(
      screen.getByRole("heading", { name: /When the trust funds run out/i }),
    ).toBeInTheDocument();
  });
});
