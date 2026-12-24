import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { SocialSecurity } from "./SocialSecurity";

jest.mock("react-chartjs-2", () => ({
  Line: () => null,
  Bar: () => null,
}));

describe("SocialSecurity Component", () => {
  test("renders claiming analyzer, loads 2027 max benefit ($4,188) on Max Earner persona, and shows 2026 solvency tab", () => {
    const searchParams = new URLSearchParams({ persona: "highEarner" });
    render(
      <SocialSecurity
        searchParams={searchParams}
        setSearchParams={jest.fn()}
        showSnackbar={jest.fn()}
      />,
    );

    expect(screen.getByLabelText(/Full monthly benefit/i)).toHaveValue(4188);
    expect(screen.getByText(/^\$4,188/)).toBeInTheDocument();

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

  test("a link made after one edit reopens with the same inputs", () => {
    const setSearchParams = jest.fn();
    const { unmount } = render(
      <SocialSecurity
        searchParams={new URLSearchParams()}
        setSearchParams={setSearchParams}
        showSnackbar={jest.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText(/Age you expect to live to/i), {
      target: { value: "90" },
    });
    const link = setSearchParams.mock.calls.at(-1)[0];
    unmount();

    render(
      <SocialSecurity
        searchParams={link}
        setSearchParams={jest.fn()}
        showSnackbar={jest.fn()}
      />,
    );
    expect(screen.getByLabelText(/Full monthly benefit/i)).toHaveValue(2000);
    expect(screen.getByLabelText(/Age you expect to live to/i)).toHaveValue(90);
  });

  test("handles a zero benefit and a full retirement age with months", () => {
    render(
      <SocialSecurity
        searchParams={new URLSearchParams("persona=custom&pia=0&fra=66-8")}
        setSearchParams={jest.fn()}
        showSnackbar={jest.fn()}
      />,
    );
    expect(screen.getByText("Enter your monthly benefit")).toBeInTheDocument();
    expect(screen.getByText("Claim at 66 and 8 months")).toBeInTheDocument();
  });
});
