/* eslint-disable testing-library/no-node-access -- meta tags live in <head>, outside any rendered container */
import { renderHook } from "@testing-library/react";
import { usePageMeta } from "./usePageMeta";

describe("usePageMeta", () => {
  beforeEach(() => {
    document.head.innerHTML = `
      <meta name="description" content="old">
      <meta property="og:description" content="old">
      <meta property="og:title" content="old">
      <meta property="twitter:title" content="old">
      <meta property="og:url" content="old">
    `;
  });

  const meta = (selector) =>
    document.head.querySelector(selector).getAttribute("content");

  test("sets the title and social meta tags", () => {
    renderHook(() => usePageMeta({ title: "Tool", description: "About it" }));
    expect(document.title).toBe("Tool | Brass Tax");
    expect(meta('meta[name="description"]')).toBe("About it");
    expect(meta('meta[property="og:description"]')).toBe("About it");
    expect(meta('meta[property="og:title"]')).toBe("Tool | Brass Tax");
    expect(meta('meta[property="twitter:title"]')).toBe("Tool | Brass Tax");
    expect(meta('meta[property="og:url"]')).toBe(window.location.href);
  });

  test("falls back to the site name and leaves descriptions alone", () => {
    renderHook(() => usePageMeta({}));
    expect(document.title).toBe("Brass Tax");
    expect(meta('meta[name="description"]')).toBe("old");
  });
});
