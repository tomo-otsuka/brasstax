import { act, renderHook } from "@testing-library/react";
import {
  booleanParam,
  enumParam,
  handleNumberInput,
  integerParam,
  numberParam,
  useUrlState,
} from "./useUrlState";

const makeUrl = (query = "") => ({
  searchParams: new URLSearchParams(query),
  setSearchParams: jest.fn(),
});

describe("param parsers", () => {
  it("numberParam clamps and falls back to the default", () => {
    const parse = numberParam(10, { min: 0, max: 100 });
    expect(parse(new URLSearchParams("x=250"), "x")).toBe(100);
    expect(parse(new URLSearchParams("x=abc"), "x")).toBe(10);
    expect(parse(new URLSearchParams(""), "x")).toBe(10);
  });

  it("integerParam floors the parsed value", () => {
    expect(integerParam(0, { max: 3 })(new URLSearchParams("t=2.7"), "t")).toBe(
      2,
    );
  });

  it("enumParam rejects values outside the allowed list", () => {
    const parse = enumParam(["a", "b"], "a");
    expect(parse(new URLSearchParams("k=b"), "k")).toBe("b");
    expect(parse(new URLSearchParams("k=z"), "k")).toBe("a");
  });

  it("booleanParam reads true/false only", () => {
    const parse = booleanParam(false);
    expect(parse(new URLSearchParams("f=true"), "f")).toBe(true);
    expect(parse(new URLSearchParams("f=yes"), "f")).toBe(false);
  });
});

describe("useUrlState", () => {
  it("seeds state from the URL", () => {
    const url = makeUrl("income=5000");
    const { result } = renderHook(() =>
      useUrlState(url, "income", numberParam(100)),
    );
    expect(result.current[0]).toBe(5000);
  });

  it("writes updates to state and the URL, keeping other params", () => {
    const url = makeUrl("other=1");
    const { result } = renderHook(() =>
      useUrlState(url, "income", numberParam(100)),
    );
    act(() => result.current[1](42));
    expect(result.current[0]).toBe(42);
    const [next, opts] = url.setSearchParams.mock.calls[0];
    expect(next.get("income")).toBe("42");
    expect(next.get("other")).toBe("1");
    expect(opts).toEqual({ replace: true });
  });

  it("can store a different raw value in the URL", () => {
    const url = makeUrl();
    const { result } = renderHook(() =>
      useUrlState(url, "income", numberParam(100)),
    );
    act(() => result.current[1](0, ""));
    expect(result.current[0]).toBe(0);
    expect(url.setSearchParams.mock.calls[0][0].get("income")).toBe("");
  });

  it("handleNumberInput passes the number to state and the raw text to the URL", () => {
    const url = makeUrl();
    const { result } = renderHook(() =>
      useUrlState(url, "income", numberParam(100)),
    );
    act(() =>
      handleNumberInput(result.current[1])({ target: { value: "75" } }),
    );
    expect(result.current[0]).toBe(75);
    expect(url.setSearchParams.mock.calls[0][0].get("income")).toBe("75");
  });

  it("ignores later URL changes unless syncFromUrl is set", () => {
    let url = makeUrl("income=1");
    const { result: plain, rerender: rerenderPlain } = renderHook(() =>
      useUrlState(url, "income", numberParam(0)),
    );
    const { result: synced, rerender: rerenderSynced } = renderHook(() =>
      useUrlState(url, "income", numberParam(0), { syncFromUrl: true }),
    );
    url = makeUrl("income=2");
    rerenderPlain();
    rerenderSynced();
    expect(plain.current[0]).toBe(1);
    expect(synced.current[0]).toBe(2);
  });
});
