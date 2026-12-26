import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { MegaCapIpoVisualizer } from "./MegaCapIpoVisualizer";
import { IPO_CONFIGS, IPO_ORDER } from "../data/ipoConfigs";

jest.mock("react-chartjs-2", () => ({ Line: () => null, Bar: () => null }));

const renderPage = (query) => {
  const setSearchParams = jest.fn();
  render(
    <MegaCapIpoVisualizer
      searchParams={new URLSearchParams(query)}
      setSearchParams={setSearchParams}
      showSnackbar={jest.fn()}
    />,
  );
  return { setSearchParams };
};

describe("MegaCapIpoVisualizer", () => {
  test.each(IPO_ORDER)("shows %s without broken numbers", (ticker) => {
    renderPage(`ticker=${ticker}`);
    expect(
      screen.getAllByText(new RegExp(IPO_CONFIGS[ticker].companyName)).length,
    ).toBeGreaterThan(0);
    expect(document.body).not.toHaveTextContent(/NaN|undefined|Infinity/);
  });

  test("switches companies and keeps the choice in the link", () => {
    const { setSearchParams } = renderPage("ticker=spcx");
    fireEvent.click(screen.getByRole("button", { name: /ANT/ }));
    const [params] = setSearchParams.mock.calls.at(-1);
    expect(params.get("ticker")).toBe("ant");
  });

  test("ignores a bad link", () => {
    renderPage("ticker=nope&price=abc&day=-5");
    expect(document.body).not.toHaveTextContent(/NaN|undefined|Infinity/);
  });
});
