import { taxLabel } from "./taxLabel";

test("spells out abbreviated taxes and keeps the rest", () => {
  expect(taxLabel("LTCG Tax")).toBe("Long-Term Capital Gains Tax");
  expect(taxLabel("NIIT")).toBe("Net Investment Income Tax");
  expect(taxLabel("Medicare Tax")).toBe("Medicare Tax");
});
