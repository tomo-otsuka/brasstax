import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { PresetList } from "./PresetList";
import { TAX_CHART_PRESETS } from "../data/presetData";

describe("PresetList", () => {
  test("links each preset to the page with its params", () => {
    render(
      <MemoryRouter>
        <PresetList
          basePath="/tax-rate-explorer"
          presets={[
            {
              name: "A",
              params: { ordinaryIncome: 1000, filingStatus: "single" },
            },
            { name: "B", params: { selectedState: "new-york" } },
          ]}
        />
      </MemoryRouter>,
    );
    expect(screen.getByRole("link", { name: "A" })).toHaveAttribute(
      "href",
      "/tax-rate-explorer?ordinaryIncome=1000&filingStatus=single",
    );
    expect(screen.getByRole("link", { name: "B" })).toHaveAttribute(
      "href",
      "/tax-rate-explorer?selectedState=new-york",
    );
  });

  test("adds shared params to every link", () => {
    render(
      <MemoryRouter>
        <PresetList
          basePath="/x"
          presets={[{ name: "A", params: { ordinaryIncome: 1000 } }]}
          sharedParams={{ year: 2027 }}
        />
      </MemoryRouter>,
    );
    expect(screen.getByRole("link", { name: "A" })).toHaveAttribute(
      "href",
      "/x?year=2027&ordinaryIncome=1000",
    );
  });

  test("renders every shipped Tax Rate Explorer preset", () => {
    render(
      <MemoryRouter>
        <PresetList presets={TAX_CHART_PRESETS} basePath="/x" />
      </MemoryRouter>,
    );
    expect(screen.getAllByRole("link")).toHaveLength(TAX_CHART_PRESETS.length);
  });
});
