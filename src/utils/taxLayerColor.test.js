import { taxLayerColor } from "./taxLayerColor";

test("state income, state payroll and city taxes each get their own color", () => {
  const colors = [
    "New York Income Tax",
    "New York Payroll Tax",
    "New York City Tax",
  ].map(taxLayerColor);
  expect(new Set(colors).size).toBe(3);
});

test("every state's income tax shares one color", () => {
  expect(taxLayerColor("Ohio Income Tax")).toBe(
    taxLayerColor("New York Income Tax"),
  );
});
