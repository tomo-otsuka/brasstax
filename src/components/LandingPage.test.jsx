import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { LandingPage } from "./LandingPage";
import { TOOLS } from "../tools.jsx";

const TOOL_PATHS = TOOLS.map((tool) => tool.path);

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

  test("shows a card with details for every tool", () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>,
    );
    expect(TOOLS).toHaveLength(9);
    TOOLS.forEach((tool) => {
      expect(
        screen.getByRole("heading", { name: tool.label }),
      ).toBeInTheDocument();
    });
    expect(screen.getByText("Free, no ads or tracking")).toBeInTheDocument();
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
