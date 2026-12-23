import React from "react";
import { render, screen } from "@testing-library/react";
import { ResultCard } from "./ResultCard";

describe("ResultCard", () => {
  test("formats numeric values as dollars with cents", () => {
    render(<ResultCard title="Tax Due" value={1234.5} label="Due now" />);
    expect(
      screen.getByRole("heading", { name: "Tax Due" }),
    ).toBeInTheDocument();
    expect(screen.getByText("$1,234.50")).toBeInTheDocument();
    expect(screen.getByText("Due now")).toBeInTheDocument();
  });

  test("passes non-numeric values through with custom prefix and suffix", () => {
    render(
      <ResultCard title="Rate" value="22" valuePrefix="" valueSuffix="%" />,
    );
    expect(screen.getByText("22%")).toBeInTheDocument();
  });

  test("shows the subtitle and children", () => {
    render(
      <ResultCard title="T" value={0} subtitle="Sub">
        <span>child content</span>
      </ResultCard>,
    );
    expect(screen.getByText("Sub")).toBeInTheDocument();
    expect(screen.getByText("child content")).toBeInTheDocument();
  });

  test("puts the minus sign before the dollar sign", () => {
    render(<ResultCard title="T" value={-1234.5} />);
    expect(screen.getByText("-$1,234.50")).toBeInTheDocument();
  });
});
