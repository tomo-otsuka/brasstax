import { CITY_TAX_DATA, getCityOptions } from "./cityTaxData";
import { FILING_STATUS_VALUES, STATE_VALUES, TAX_YEARS } from "../constants";
import {
  FEDERAL_STANDARD_DEDUCTIONS,
  FEDERAL_INCOME_TAX_BRACKETS,
  FILING_STATUS_TO_LONG_TERM_BRACKETS,
} from "./federalTaxData";
import {
  STATE_TAX_DATA,
  STATE_STANDARD_DEDUCTION_AMOUNTS,
} from "./stateTaxData";
import { STATES_AWAITING_FIGURES } from "./stateTaxData2027";

// calculateTaxFromBrackets walks brackets from the top down, so tables must be
// sorted by bracketStart descending and end with a 0 bracket.
const expectValidBrackets = (brackets) => {
  expect(Array.isArray(brackets)).toBe(true);
  expect(brackets.length).toBeGreaterThan(0);
  brackets.forEach(({ bracketStart, rate }, i) => {
    expect(Number.isFinite(bracketStart)).toBe(true);
    expect(rate).toBeGreaterThanOrEqual(0);
    expect(rate).toBeLessThan(1);
    if (i > 0) {
      expect(bracketStart).toBeLessThan(brackets[i - 1].bracketStart);
    }
  });
  expect(brackets[brackets.length - 1].bracketStart).toBe(0);
};

const expectDeductionsForEveryStatus = (deductions) => {
  FILING_STATUS_VALUES.forEach((status) => {
    expect(Number.isFinite(deductions[status])).toBe(true);
    expect(deductions[status]).toBeGreaterThanOrEqual(0);
  });
};

describe.each(TAX_YEARS)("federal tax data for %d", (year) => {
  test("has a standard deduction for every filing status", () => {
    expectDeductionsForEveryStatus(FEDERAL_STANDARD_DEDUCTIONS[year]);
  });

  test.each(FILING_STATUS_VALUES)("%s income brackets are valid", (status) => {
    expectValidBrackets(FEDERAL_INCOME_TAX_BRACKETS[year][status]);
  });

  test.each(FILING_STATUS_VALUES)(
    "%s LTCG brackets ascend and end at Infinity",
    (status) => {
      const brackets = FILING_STATUS_TO_LONG_TERM_BRACKETS[year][status];
      const ends = brackets.map(({ bracketEnd }) => bracketEnd);
      expect(ends).toEqual([...ends].sort((a, b) => a - b));
      expect(new Set(ends).size).toBe(ends.length);
      expect(ends[ends.length - 1]).toBe(Infinity);
    },
  );
});

describe.each(TAX_YEARS)("state tax data for %d", (year) => {
  test("covers every state and only known states", () => {
    expect(Object.keys(STATE_TAX_DATA[year]).sort()).toEqual(
      [...STATE_VALUES].sort(),
    );
    Object.keys(STATE_STANDARD_DEDUCTION_AMOUNTS[year]).forEach((state) => {
      expect(STATE_VALUES).toContain(state);
    });
  });

  test.each(STATE_VALUES)("%s has valid rates and brackets", (state) => {
    const data = STATE_TAX_DATA[year][state];
    expect(data.property_tax_rate).toBeGreaterThanOrEqual(0);
    expect(data.property_tax_rate).toBeLessThan(0.05);
    expect(data.sales_tax_rate).toBeGreaterThanOrEqual(0);
    expect(data.sales_tax_rate).toBeLessThan(0.15);

    if (data.income_tax_brackets) {
      FILING_STATUS_VALUES.forEach((status) =>
        expectValidBrackets(data.income_tax_brackets[status]),
      );
    }
    if (data.long_term_capital_gains_brackets) {
      expectValidBrackets(data.long_term_capital_gains_brackets);
      expectValidBrackets(data.separate_long_term_capital_gains_brackets);
    }
    if (STATE_STANDARD_DEDUCTION_AMOUNTS[year][state]) {
      expectDeductionsForEveryStatus(
        STATE_STANDARD_DEDUCTION_AMOUNTS[year][state],
      );
    }
  });
});

describe("city tax data", () => {
  const cities = Object.values(CITY_TAX_DATA).flat();

  test("covers only known states, with an id per option unique across states", () => {
    Object.keys(CITY_TAX_DATA).forEach((state) => {
      expect(STATE_VALUES).toContain(state);
    });
    const ids = STATE_VALUES.flatMap((state) =>
      getCityOptions(state).map(({ id }) => id),
    );
    expect(new Set(ids).size).toBe(ids.length);
  });

  test.each(cities.map((city) => [city.readable, city]))(
    "%s has either brackets or a resident rule",
    (_, { brackets, resident, nonresident }) => {
      if (brackets) {
        FILING_STATUS_VALUES.forEach((status) =>
          expectValidBrackets(brackets[status]),
        );
        return;
      }
      [resident, nonresident].forEach(({ rate, base }) => {
        expect(rate).toBeGreaterThan(0);
        expect(rate).toBeLessThan(0.2);
        expect(["wages", "allIncome", "stateTax"]).toContain(base);
      });
    },
  );
});

describe.each(TAX_YEARS)("county tax data for %d", (year) => {
  test.each([
    ["maryland", 24],
    ["indiana", 92],
  ])("%s has all %d counties with valid rates", (state, count) => {
    const counties = getCityOptions(state, year);
    expect(counties).toHaveLength(count);
    counties.forEach(({ brackets, wholeIncomeRates }) => {
      FILING_STATUS_VALUES.forEach((status) => {
        const rates = (brackets || wholeIncomeRates)[status];
        expectValidBrackets(rates);
        rates.forEach(({ rate }) => {
          expect(rate).toBeGreaterThanOrEqual(0.005);
          expect(rate).toBeLessThanOrEqual(0.033);
        });
      });
    });
  });
});

describe("2027 amounts", () => {
  // Yearly amounts are indexed up, so a lower one is likely a typo. These laws
  // changed the brackets themselves.
  const REWRITTEN = ["colorado", "hawaii", "montana", "rhode-island"];

  test.each(STATE_VALUES.filter((state) => !REWRITTEN.includes(state)))(
    "%s brackets rise by less than 5%%",
    (state) => {
      const brackets = (year) =>
        STATE_TAX_DATA[year][state].income_tax_brackets;
      if (!brackets(2026)) return;
      FILING_STATUS_VALUES.forEach((status) => {
        const [before, after] = [2026, 2027].map((year) =>
          brackets(year)[status].map(({ bracketStart }) => bracketStart),
        );
        expect(after).toHaveLength(before.length);
        after.forEach((start, i) => {
          expect(start).toBeGreaterThanOrEqual(before[i]);
          expect(start).toBeLessThanOrEqual(before[i] * 1.05);
        });
      });
    },
  );

  test("states waiting on 2027 amounts still use 2026 brackets", () => {
    STATES_AWAITING_FIGURES[2027].forEach((state) =>
      expect(STATE_TAX_DATA[2027][state]).toEqual(STATE_TAX_DATA[2026][state]),
    );
  });
});
