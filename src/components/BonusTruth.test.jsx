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

  const renderWith = (query) =>
    render(<BonusTruth searchParams={new URLSearchParams(query)} />);

  test("opens on an example with a refund, split by bracket", () => {
    renderWith("year=2026");

    // $60k - $16,100 = $43,900 taxable, so $6,500 of the $10k bonus is taxed at
    // 12% and the rest at 22%.
    expect(screen.getByText("Estimated refund")).toBeInTheDocument();
    expect(screen.getByText("$650")).toBeInTheDocument();
    expect(screen.getByText("$6,500 at 12% = $780.00")).toBeInTheDocument();
    expect(screen.getByText("$3,500 at 22% = $770.00")).toBeInTheDocument();
  });

  test("older links that left out unedited inputs keep their numbers", () => {
    renderWith("bonusAmount=6000");
    expect(screen.getAllByRole("spinbutton")[0]).toHaveValue(75000);
    expect(screen.getByText("About even")).toBeInTheDocument();
  });

  test("an edit writes every input to the link", () => {
    const setSearchParams = jest.fn();
    render(
      <BonusTruth
        searchParams={new URLSearchParams("year=2026")}
        setSearchParams={setSearchParams}
      />,
    );
    fireEvent.change(screen.getAllByRole("spinbutton")[1], {
      target: { value: "7000" },
    });
    expect(setSearchParams.mock.calls[0][0].toString()).toBe(
      "year=2026&annualSalary=60000&bonusAmount=7000&filingStatus=single",
    );
  });

  test("asks joint filers for household income", () => {
    renderWith("filingStatus=married-filing-jointly");
    expect(
      screen.getByRole("spinbutton", {
        name: "Household income before the bonus",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Add both spouses' pay/)).toBeInTheDocument();
  });

  test("the explanation agrees with a small difference", () => {
    renderWith("annualSalary=116850&bonusAmount=5000");
    expect(screen.getByText("$1")).toBeInTheDocument();
    expect(
      screen.getByText(/\$1,100 is withheld, but your bonus adds \$1,101 to/),
    ).toBeInTheDocument();
  });

  test("calculates underpayment correctly", () => {
    render(<BonusTruth />);

    const spinbuttons = screen.getAllByRole("spinbutton");
    const salaryInput = spinbuttons[0];

    // Change Salary to 200000 (24%/32% bracket -> tax bill)
    fireEvent.change(salaryInput, { target: { value: "200000" } });

    expect(screen.getByText(/Estimated tax bill/i)).toBeInTheDocument();
  });

  test("handles zero bonus without NaN", () => {
    render(<BonusTruth />);

    const spinbuttons = screen.getAllByRole("spinbutton");
    const bonusInput = spinbuttons[1];

    fireEvent.change(bonusInput, { target: { value: "0" } });

    expect(screen.getByText(/NO BONUS ENTERED/i)).toBeInTheDocument();
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();
  });

  test("splits the withholding on bonuses over $1M", () => {
    renderWith("annualSalary=700000&bonusAmount=3000000");
    expect(screen.getByText("$1,000,000 at 22%")).toBeInTheDocument();
    expect(screen.getByText("$2,000,000 at 37%")).toBeInTheDocument();
    expect(screen.getByText("$960,000.00")).toBeInTheDocument();
  });
});
