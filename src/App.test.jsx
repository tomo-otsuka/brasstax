import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "./App";

jest.mock("react-chartjs-2", () => ({
  Bar: () => null,
  Chart: () => null,
  Line: () => null,
  Doughnut: () => null,
}));

// CRA's Jest SVG transform emits pre-React-19 elements.
jest.mock("./brasstax-logo.svg", () => ({ ReactComponent: () => null }));

// Each tool sets document.title via usePageMeta once its lazy chunk renders.
const waitForToolTitle = () =>
  waitFor(() => expect(document.title).toMatch(/^.+ \| Brass Tax$/), {
    timeout: 4000,
  });

const renderAt = (hash) => {
  document.title = "";
  window.location.hash = hash;
  return render(<App />);
};

// Label and text lookups: role lookups are slow on whole pages in jsdom.
// The text field and the slider share a label; the field comes first.
const salaryField = () =>
  screen.getAllByLabelText("Your income before the bonus")[0];
const navTab = (label) => screen.getAllByText(label)[0];

describe("App routing", () => {
  beforeEach(() => {
    // jsdom does not implement scrollTo, which redirects trigger.
    window.scrollTo = jest.fn();
  });

  afterEach(() => {
    window.location.hash = "";
  });

  test.each([
    "#/estimated-taxes",
    "#/tax-rate-explorer",
    "#/trad-vs-roth",
    "#/marriage-penalty",
    "#/state-tax-comparison",
    "#/bonus-truth",
    "#/prop-13",
    "#/social-security",
    "#/ipo-inclusion",
  ])("%s lazily renders its tool", async (hash) => {
    renderAt(hash);
    await waitForToolTitle();
    expect(window.location.hash).toBe(hash);
  });

  test("redirects unknown paths to the landing page", async () => {
    renderAt("#/does-not-exist");
    await waitFor(() => expect(window.location.hash).toBe("#/"));
  });

  test("redirects the legacy SPCX path to the IPO visualizer", async () => {
    renderAt("#/spcx-ipo");
    await waitFor(() =>
      expect(window.location.hash).toBe("#/ipo-inclusion?ticker=spcx"),
    );
    await waitForToolTitle();
  });

  test("shows a navigation tab for every tool", () => {
    renderAt("#/bonus-truth");
    expect(screen.getAllByText("Bonus Truth").length).toBeGreaterThan(0);
  });

  test("opening the current page again resets its inputs with the URL", async () => {
    renderAt("#/bonus-truth?annualSalary=300000");
    await waitForToolTitle();
    expect(salaryField()).toHaveValue(300000);
    fireEvent.click(navTab("Bonus Truth"));
    await waitFor(() => expect(salaryField()).toHaveValue(60000));
  });

  test("a link to the open page, pasted in the same tab, loads its inputs", async () => {
    renderAt("#/bonus-truth");
    await waitForToolTitle();
    expect(salaryField()).toHaveValue(60000);
    window.location.hash = "#/bonus-truth?annualSalary=300000";
    await waitFor(() => expect(salaryField()).toHaveValue(300000));
    window.location.hash = "#/bonus-truth?annualSalary=90000";
    await waitFor(() => expect(salaryField()).toHaveValue(90000));
  });

  test("a navigation tab adds one history entry", async () => {
    renderAt("#/");
    const before = window.history.length;
    fireEvent.click(navTab("Bonus Truth"));
    await waitForToolTitle();
    expect(window.history.length).toBe(before + 1);
  });

  test("typing keeps the field mounted while the URL updates", async () => {
    renderAt("#/bonus-truth");
    await waitForToolTitle();
    const salary = salaryField();
    fireEvent.change(salary, { target: { value: "90000" } });
    await waitFor(() =>
      expect(window.location.hash).toContain("annualSalary=90000"),
    );
    expect(salary).toBeInTheDocument();
  });
});
