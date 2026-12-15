import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { LandingPage } from "./LandingPage";

// Must match the routes in App.jsx.
const TOOL_PATHS = [
  "/estimated-taxes",
  "/tax-rate-explorer",
  "/trad-vs-roth",
  "/marriage-penalty",
  "/state-tax-comparison",
  "/bonus-truth",
  "/prop-13",
  "/social-security",
  "/ipo-inclusion",
];

describe("LandingPage", () => {
  test("links to every tool exactly once", () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>,
    );
    const hrefs = screen
      .getAllByRole("link")
      .map((a) => a.getAttribute("href"))
      .filter((href) => TOOL_PATHS.includes(href));
    expect(hrefs.sort()).toEqual([...TOOL_PATHS].sort());
  });

  test("sets the page title", () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>,
    );
    expect(document.title).toBe("Personal Finance & Tax Tools | Brass Tax");
  });
});
