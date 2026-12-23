import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { ErrorBoundary } from "./ErrorBoundary";

function Bomb({ shouldThrow }) {
  if (shouldThrow) {
    throw new Error("Test explosion");
  }
  return <div>Recovered safely</div>;
}

describe("ErrorBoundary", () => {
  let consoleErrorSpy;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  test("renders fallback UI when a child throws and recovers on Try Again", () => {
    let shouldThrow = true;
    const { rerender } = render(
      <ErrorBoundary resetKey="/a">
        <Bomb shouldThrow={shouldThrow} />
      </ErrorBoundary>,
    );

    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
    expect(screen.getByText("Test explosion")).toBeInTheDocument();

    shouldThrow = false;
    rerender(
      <ErrorBoundary resetKey="/a">
        <Bomb shouldThrow={shouldThrow} />
      </ErrorBoundary>,
    );

    fireEvent.click(screen.getByRole("button", { name: /Try Again/i }));
    expect(screen.getByText("Recovered safely")).toBeInTheDocument();
  });

  test("resets automatically when resetKey changes", () => {
    const { rerender } = render(
      <ErrorBoundary resetKey="/a">
        <Bomb shouldThrow={true} />
      </ErrorBoundary>,
    );

    expect(screen.getByText("Something went wrong")).toBeInTheDocument();

    rerender(
      <ErrorBoundary resetKey="/b">
        <Bomb shouldThrow={false} />
      </ErrorBoundary>,
    );

    expect(screen.getByText("Recovered safely")).toBeInTheDocument();
  });

  test("offers a reload when a page's code fails to load", () => {
    const MissingChunk = () => {
      throw Object.assign(new Error("Loading chunk 1 failed"), {
        name: "ChunkLoadError",
      });
    };
    const onReload = jest.fn();
    render(
      <ErrorBoundary resetKey="/a" onReload={onReload}>
        <MissingChunk />
      </ErrorBoundary>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Reload Page" }));
    expect(onReload).toHaveBeenCalledTimes(1);
  });
});
