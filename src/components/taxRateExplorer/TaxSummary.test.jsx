import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { TaxSummary } from "./TaxSummary";

const group = (id, label, taxes) => ({
  id,
  label,
  color: "#000",
  amount: taxes.reduce((sum, [, amount]) => sum + amount, 0),
  taxes,
});

const renderSummary = (props) =>
  render(
    <TaxSummary
      totalIncome={100000}
      totalTax={25000}
      groups={[
        group("federal", "Federal income", [["Federal Income Tax", 17000]]),
        group("payroll", "Payroll", [
          ["Medicare Tax", 1500],
          ["Social Security Tax", 6500],
        ]),
        group("state", "Texas income", []),
      ]}
      rates={[0.22, 0.077, 0]}
      incomeName="wages"
      {...props}
    />,
  );

const row = (name) => screen.getByRole("row", { name });

test("shows the total, each group and what is kept", () => {
  renderSummary();
  expect(screen.getByText("$25,000")).toBeInTheDocument();
  expect(screen.getByText("25.0% of income")).toBeInTheDocument();
  expect(row(/^Federal income \$17,000 22\.0¢$/)).toBeVisible();
  expect(row(/^You keep \$75,000 70\.3¢$/)).toBeVisible();
});

test("leaves out groups with no tax", () => {
  renderSummary();
  expect(screen.queryByText("Texas income")).not.toBeInTheDocument();
});

test("opens a group to list its taxes", () => {
  renderSummary();
  expect(screen.getByText("Medicare Tax")).not.toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Payroll" }));
  expect(row(/^Medicare Tax \$1,500/)).toBeVisible();
  // A group of one has nothing more to show
  expect(
    screen.queryByRole("button", { name: "Federal income" }),
  ).not.toBeInTheDocument();
});

test("handles zero income", () => {
  renderSummary({ totalIncome: 0, totalTax: 0, groups: [], rates: [] });
  expect(screen.getByText("0.0% of income")).toBeInTheDocument();
});
