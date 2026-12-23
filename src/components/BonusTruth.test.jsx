import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { BonusTruth } from "./BonusTruth";

// Mock Chart.js to avoid canvas errors in test environment
jest.mock("react-chartjs-2", () => ({
  Bar: () => null,
}));

describe("BonusTruth Component", () => {
  test("renders correctly", () => {
    render(<BonusTruth />);
    expect(screen.getByText("The Truth About Your Bonus")).toBeInTheDocument();
  });

  test("calculates exact withholding match for default values ($75k Single + $5k bonus)", () => {
    render(<BonusTruth />);

    // 2026 Single: $75k - $16,100 = $58,900 taxable (in 22% bracket: $50,400–$105,700)
    // Marginal federal income tax on $5,000 bonus = $1,100 (22%), matching 22% withholding
    expect(screen.getByText(/EXACT WITHHOLDING MATCH/i)).toBeInTheDocument();

    const spinbuttons = screen.getAllByRole("spinbutton");
    const salaryInput = spinbuttons[0];

    expect(salaryInput).toHaveValue(75000);

    // Change Salary to 30000 (12% bracket -> refund)
    fireEvent.change(salaryInput, { target: { value: "30000" } });
    expect(screen.getByText(/ESTIMATED REFUND/i)).toBeInTheDocument();
  });

  test("calculates underpayment correctly", () => {
    render(<BonusTruth />);

    const spinbuttons = screen.getAllByRole("spinbutton");
    const salaryInput = spinbuttons[0];

    // Change Salary to 200000 (24%/32% bracket -> tax bill)
    fireEvent.change(salaryInput, { target: { value: "200000" } });

    expect(screen.getByText(/POTENTIAL TAX BILL/i)).toBeInTheDocument();
  });

  test("handles zero bonus without NaN", () => {
    render(<BonusTruth />);

    const spinbuttons = screen.getAllByRole("spinbutton");
    const bonusInput = spinbuttons[1];

    fireEvent.change(bonusInput, { target: { value: "0" } });

    expect(screen.getByText(/NO BONUS ENTERED/i)).toBeInTheDocument();
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();
  });

  test("quotes the blended withholding rate for bonuses over $1M", () => {
    render(
      <BonusTruth
        searchParams={
          new URLSearchParams("annualSalary=700000&bonusAmount=3000000")
        }
      />,
    );
    // ($1M * 22% + $2M * 37%) / $3M
    expect(
      screen.getByText(/The 32.0% flat withholding is below/),
    ).toBeInTheDocument();
  });
});
