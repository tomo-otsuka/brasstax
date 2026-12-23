import { act, renderHook } from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router-dom";
import { useScrollToTopOnNavigate } from "./useScrollToTopOnNavigate";

const setup = () =>
  renderHook(
    () => {
      useScrollToTopOnNavigate();
      return useNavigate();
    },
    { wrapper: MemoryRouter },
  );

describe("useScrollToTopOnNavigate", () => {
  beforeEach(() => {
    window.scrollTo = jest.fn();
  });

  test("scrolls to the top when the page changes, but not on load", () => {
    const { result } = setup();
    expect(window.scrollTo).not.toHaveBeenCalled();
    act(() => result.current("/bonus-truth"));
    expect(window.scrollTo).toHaveBeenCalledTimes(1);
    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  });

  test("keeps the position when only the query string changes", () => {
    const { result } = setup();
    act(() => result.current("/?income=1", { replace: true }));
    act(() => result.current("/?income=2"));
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  test("leaves back navigation to the browser", () => {
    const { result } = setup();
    act(() => result.current("/bonus-truth"));
    window.scrollTo.mockClear();
    act(() => result.current(-1));
    expect(window.scrollTo).not.toHaveBeenCalled();
  });
});
