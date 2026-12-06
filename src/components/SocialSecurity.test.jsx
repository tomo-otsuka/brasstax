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

    expect(screen.getByLabelText(/Monthly PIA at FRA/i)).toHaveValue(4152);
    expect(screen.getByText(/\$4,152\/mo/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Trust Fund Solvency/i }));

    expect(screen.getByText(/2026 Trustees Report/i)).toBeInTheDocument();
    expect(screen.getByText(/4\.42% of taxable payroll/i)).toBeInTheDocument();
  });
});
