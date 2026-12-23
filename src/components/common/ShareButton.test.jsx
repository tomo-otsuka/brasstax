import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ShareButton } from "./ShareButton";

describe("ShareButton", () => {
  const originalClipboard = navigator.clipboard;
  afterEach(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: originalClipboard,
      configurable: true,
    });
  });

  const mockClipboard = (writeText) =>
    Object.defineProperty(navigator, "clipboard", {
      value: writeText ? { writeText } : undefined,
      configurable: true,
    });

  test("copies the URL from getUrl and calls onCopy", async () => {
    const writeText = jest.fn(() => Promise.resolve());
    mockClipboard(writeText);
    const onCopy = jest.fn();
    render(
      <ShareButton getUrl={() => "https://example.test/x"} onCopy={onCopy} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Share" }));
    expect(writeText).toHaveBeenCalledWith("https://example.test/x");
    await waitFor(() => expect(onCopy).toHaveBeenCalledTimes(1));
  });

  test("defaults to the current page URL and a custom label", () => {
    const writeText = jest.fn(() => Promise.resolve());
    mockClipboard(writeText);
    render(<ShareButton label="Share Analysis" />);
    fireEvent.click(screen.getByRole("button", { name: "Share Analysis" }));
    expect(writeText).toHaveBeenCalledWith(window.location.href);
  });

  test("does not report a copy when the clipboard rejects", async () => {
    const writeText = jest.fn(() => Promise.reject(new Error("denied")));
    mockClipboard(writeText);
    window.prompt = jest.fn();
    const onCopy = jest.fn();
    render(<ShareButton onCopy={onCopy} />);
    fireEvent.click(screen.getByRole("button", { name: "Share" }));
    await waitFor(() => expect(window.prompt).toHaveBeenCalled());
    expect(onCopy).not.toHaveBeenCalled();
  });

  test("shows the link instead when no clipboard API exists", () => {
    mockClipboard(undefined);
    window.prompt = jest.fn();
    const onCopy = jest.fn();
    render(
      <ShareButton getUrl={() => "https://example.test/x"} onCopy={onCopy} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Share" }));
    expect(window.prompt).toHaveBeenCalledWith(
      expect.any(String),
      "https://example.test/x",
    );
    expect(onCopy).not.toHaveBeenCalled();
  });
});
