import React from "react";
import { MemoryRouter, useSearchParams } from "react-router-dom";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { TaxRateExplorer } from "../TaxRateExplorer";
import { MarriagePenalty } from "../MarriagePenalty";

jest.mock("react-chartjs-2", () => ({ Line: () => null, Bar: () => null }));

const renderPage = (Page, query) => {
  const Wrapper = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    return (
      <>
        <Page
          searchParams={searchParams}
          setSearchParams={setSearchParams}
          showSnackbar={jest.fn()}
        />
        <output data-testid="query">{searchParams.toString()}</output>
      </>
    );
  };
  render(
    <MemoryRouter initialEntries={[`/?${query}`]}>
      <Wrapper />
    </MemoryRouter>,
  );
};

const choose = (label, option) => {
  fireEvent.mouseDown(screen.getByLabelText(label));
  fireEvent.click(
    within(screen.getByRole("listbox")).getByRole("option", { name: option }),
  );
};

const CITY = /City tax \(optional\)/;

describe.each([
  ["TaxRateExplorer", TaxRateExplorer],
  ["MarriagePenalty", MarriagePenalty],
])("city tax field on %s", (_, Page) => {
  test("is hidden in a state without city taxes", () => {
    renderPage(Page, "selectedState=texas");
    expect(screen.queryByLabelText(CITY)).not.toBeInTheDocument();
  });

  test("starts at None, then adds the chosen city's line and URL param", () => {
    renderPage(Page, "selectedState=new-york");
    expect(screen.queryByText("New York City Tax")).not.toBeInTheDocument();

    choose(CITY, "New York City");
    expect(screen.getByText("New York City Tax")).toBeInTheDocument();
    expect(screen.getByTestId("query")).toHaveTextContent("city=new-york-city");
    expect(screen.queryByText("I live here")).not.toBeInTheDocument();
  });

  test("shows the live/work switch only when it changes the tax", () => {
    renderPage(Page, "selectedState=pennsylvania&city=philadelphia");
    expect(screen.getByText(/3\.74% of wages\./)).toBeInTheDocument();
    fireEvent.click(screen.getByText("I only work here"));
    expect(screen.getByText(/3\.43% of wages\./)).toBeInTheDocument();
    expect(screen.getByTestId("query")).toHaveTextContent("cityTie=work");
  });

  test("lets an unlisted city use a typed rate", () => {
    renderPage(Page, "selectedState=ohio");
    choose(CITY, "Other: enter a rate");
    fireEvent.change(screen.getByLabelText("City tax rate (%)"), {
      target: { value: "2.5" },
    });
    expect(screen.getByText("City Tax")).toBeInTheDocument();
    expect(screen.getByTestId("query")).toHaveTextContent("cityRate=2.5");
  });

  test("ignores a city left over from another state", () => {
    renderPage(Page, "selectedState=missouri&city=philadelphia");
    expect(screen.getByLabelText(CITY)).toHaveTextContent("None");
  });

  test("offers counties in Maryland", () => {
    renderPage(Page, "selectedState=maryland");
    expect(
      screen.getByText(/Every county here charges its own income tax/),
    ).toBeInTheDocument();
    choose(/County tax/, "Howard County");
    expect(screen.getByText("Howard County Tax")).toBeInTheDocument();
    expect(screen.getByTestId("query")).toHaveTextContent(
      "city=maryland-howard",
    );
  });
});
