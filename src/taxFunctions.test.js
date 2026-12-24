import {
  calculateTax,
  adjustIncomes,
  calculateDeduction,
  calculateIncomeTax,
  calculateLongTermCapitalGainsTax,
  calculateSocialSecurityTax,
  calculateMedicareTax,
  calculateAdditionalMedicareTax,
  calculateNetInvestmentIncomeTax,
} from "./taxFunctions";
import {
  FilingStatusEnum,
  DeductionTypeEnum,
  JurisdictionEnum,
} from "./constants";
import { FEDERAL_STANDARD_DEDUCTIONS } from "./data/federalTaxData";
import { STATE_STANDARD_DEDUCTION_AMOUNTS } from "./data/stateTaxData";

describe("Tax Functions - Comprehensive Tests", () => {
  // --- calculateTax Tests ---
  describe("calculateTax", () => {
    test("should calculate federal tax for a single filer with only ordinary income and standard deduction", () => {
      const result = calculateTax({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        ordinaryIncome: 50000,
        shortTermCapitalGains: 0,
        longTermCapitalGains: 0,
        deductionType: DeductionTypeEnum.STANDARD.name,
        itemizedDeduction: 0,
        taxCredits: 0,
      });
      // Expected value based on 2026 federal tax brackets for single filer with $50,000 ordinary income
      // $50,000 - $16,100 (standard deduction) = $33,900 taxable income
      // 12400 * 0.10 = 1240
      // (33900 - 12400) * 0.12 = 21500 * 0.12 = 2580
      // Total = 1240 + 2580 = 3820
      expect(result["Federal Income Tax"]).toBeCloseTo(3820);
    });

    test("should calculate federal tax for married filing jointly with ordinary income and itemized deduction", () => {
      const result = calculateTax({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.MARRIED_FILING_JOINTLY.name,
        ordinaryIncome: 150000,
        shortTermCapitalGains: 0,
        longTermCapitalGains: 0,
        deductionType: DeductionTypeEnum.ITEMIZED.name,
        itemizedDeduction: 30000,
        taxCredits: 0,
      });
      // Expected value based on 2026 federal tax brackets for MFJ with $150,000 ordinary income
      // $150,000 - $30,000 (itemized deduction) = $120,000 taxable income
      // 24800 * 0.10 = 2480
      // (100800 - 24800) * 0.12 = 76000 * 0.12 = 9120
      // (120000 - 100800) * 0.22 = 19200 * 0.22 = 4224
      // Total = 2480 + 9120 + 4224 = 15824
      expect(result["Federal Income Tax"]).toBeCloseTo(15824);
    });

    test("should handle tax credits correctly", () => {
      const result = calculateTax({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        ordinaryIncome: 50000,
        shortTermCapitalGains: 0,
        longTermCapitalGains: 0,
        deductionType: DeductionTypeEnum.STANDARD.name,
        itemizedDeduction: 0,
        taxCredits: 1000,
      });
      // Base income tax 3820 + SS 3100 + Medicare 725 = 7645
      // 7645 - 1000 credits = 6645
      expect(result["Total Tax"]).toBeCloseTo(6645);
    });

    test("credits can't reduce payroll taxes", () => {
      const result = calculateTax({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        ordinaryIncome: 10000,
        shortTermCapitalGains: 0,
        longTermCapitalGains: 0,
        deductionType: DeductionTypeEnum.STANDARD.name,
        itemizedDeduction: 0,
        taxCredits: 5000,
      });
      // No income tax below the standard deduction; 7.65% payroll tax stays.
      expect(result["Total Tax"]).toBeCloseTo(765);
    });

    test("should correctly calculate tax with short-term capital gains", () => {
      const result = calculateTax({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        ordinaryIncome: 40000,
        shortTermCapitalGains: 5000,
        longTermCapitalGains: 0,
        deductionType: DeductionTypeEnum.STANDARD.name,
        itemizedDeduction: 0,
        taxCredits: 0,
      });
      // Taxable income: (40000 + 5000) - 16100 = 28900
      // 12400 * 0.10 = 1240
      // (28900 - 12400) * 0.12 = 16500 * 0.12 = 1980
      // Total = 1240 + 1980 = 3220
      expect(result["Federal Income Tax"]).toBeCloseTo(3220);
    });

    test("should correctly calculate tax with long-term capital gains (federal)", () => {
      const result = calculateTax({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        ordinaryIncome: 50000,
        shortTermCapitalGains: 0,
        longTermCapitalGains: 10000,
        deductionType: DeductionTypeEnum.STANDARD.name,
        itemizedDeduction: 0,
        taxCredits: 0,
      });
      // Ordinary taxable income: 50000 - 16100 = 33900
      // Total taxable 43900 <= 49450 (2026 0% bracket for Single), so LTCG tax is 0
      expect(result["Federal Income Tax"]).toBeCloseTo(3820);
      expect(result["LTCG Tax"]).toBe(0);
    });

    test("should correctly calculate tax for California (LTCG as ordinary)", () => {
      const result = calculateTax({
        jurisdiction: JurisdictionEnum.CALIFORNIA.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        ordinaryIncome: 50000,
        shortTermCapitalGains: 0,
        longTermCapitalGains: 10000,
        deductionType: DeductionTypeEnum.STANDARD.name,
        itemizedDeduction: 0,
        taxCredits: 0,
      });
      // CA 2026 standard deduction = 5900 -> taxable = 54100
      // 11456 * 0.01 + 15701 * 0.02 + 15704 * 0.04 + 11239 * 0.06 = 1731.08,
      // less the 158 exemption credit
      expect(result["Total Tax"]).toBeCloseTo(1573.08);
    });

    test("should include Washington LTCG tax when stateJurisdiction is Washington", () => {
      const result = calculateTax({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        ordinaryIncome: 100000,
        shortTermCapitalGains: 0,
        longTermCapitalGains: 500000,
        deductionType: DeductionTypeEnum.STANDARD.name,
        stateJurisdiction: JurisdictionEnum.WASHINGTON.name,
      });
      // WA LTCG tax: (500000 - 290000) * 0.07 = 14700
      expect(result["Washington Income Tax"]).toBeCloseTo(14700);
    });

    test("should use pre-deduction MAGI for NIIT calculation", () => {
      const result = calculateTax({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        ordinaryIncome: 190000,
        shortTermCapitalGains: 0,
        longTermCapitalGains: 20000,
        deductionType: DeductionTypeEnum.STANDARD.name,
      });
      // Pre-deduction MAGI = 190000 + 20000 = 210000 (10000 over $200k threshold)
      // NIIT = 10000 * 0.038 = 380
      expect(result["NIIT"]).toBeCloseTo(380);
    });
  });

  // --- adjustIncomes Tests ---
  describe("adjustIncomes", () => {
    test("should apply standard deduction and keep incomes positive", () => {
      const [ordinary, short, long] = adjustIncomes({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        ordinaryIncome: 20000,
        shortTermCapitalGains: 5000,
        longTermCapitalGains: 2000,
        deductionType: DeductionTypeEnum.STANDARD.name,
        itemizedDeduction: 0,
      });
      // Standard deduction for single federal is 16100
      // ordinaryIncome: 20000 - 16100 = 3900
      expect(ordinary).toBe(3900);
      expect(short).toBe(5000);
      expect(long).toBe(2000);
    });

    test("should apply itemized deduction and keep incomes positive", () => {
      const [ordinary, short, long] = adjustIncomes({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        ordinaryIncome: 20000,
        shortTermCapitalGains: 5000,
        longTermCapitalGains: 2000,
        deductionType: DeductionTypeEnum.ITEMIZED.name,
        itemizedDeduction: 15000,
      });
      // ordinaryIncome: 20000 - 15000 = 5000
      expect(ordinary).toBe(5000);
      expect(short).toBe(5000);
      expect(long).toBe(2000);
    });

    test("should reduce short-term capital gains if ordinary income goes negative after deduction", () => {
      const [ordinary, short, long] = adjustIncomes({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        ordinaryIncome: 10000,
        shortTermCapitalGains: 5000,
        longTermCapitalGains: 2000,
        deductionType: DeductionTypeEnum.STANDARD.name,
        itemizedDeduction: 0,
      });
      // ordinaryIncome: 10000 - 16100 = -6100
      // shortTermCapitalGains: 5000 + (-6100) = -1100
      // longTermCapitalGains: 2000 + (-1100) = 900
      expect(ordinary).toBe(0);
      expect(short).toBe(0); // Fully consumed
      expect(long).toBe(900);
    });

    test("should reduce long-term capital gains if short-term capital gains go negative after deduction", () => {
      const [ordinary, short, long] = adjustIncomes({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        ordinaryIncome: 10000,
        shortTermCapitalGains: 1000,
        longTermCapitalGains: 6000,
        deductionType: DeductionTypeEnum.STANDARD.name,
        itemizedDeduction: 0,
      });
      // ordinaryIncome: 10000 - 16100 = -6100
      // shortTermCapitalGains: 1000 + (-6100) = -5100
      // longTermCapitalGains: 6000 + (-5100) = 900
      expect(ordinary).toBe(0);
      expect(short).toBe(0);
      expect(long).toBe(900);
    });

    test("should handle negative longTermCapitalGains by reducing shortTermCapitalGains", () => {
      const [ordinary, short, long] = adjustIncomes({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        ordinaryIncome: 50000,
        shortTermCapitalGains: 1000,
        longTermCapitalGains: -500,
        deductionType: DeductionTypeEnum.STANDARD.name,
        itemizedDeduction: 0,
      });
      // longTermCapitalGains becomes 0, shortTermCapitalGains becomes 1000 - 500 = 500
      expect(ordinary).toBe(
        50000 - FEDERAL_STANDARD_DEDUCTIONS[2026][FilingStatusEnum.SINGLE.name],
      );
      expect(short).toBe(500);
      expect(long).toBe(0);
    });

    test("should net negative shortTermCapitalGains against LTCG before reducing ordinaryIncome (up to 3000)", () => {
      const [ordinary, short, long] = adjustIncomes({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        ordinaryIncome: 50000,
        shortTermCapitalGains: -5000,
        longTermCapitalGains: 1000,
        deductionType: DeductionTypeEnum.STANDARD.name,
        itemizedDeduction: 0,
      });
      // Net capital loss = -5000 + 1000 = -4000; capped at -3000 ordinary deduction
      // ordinaryIncome: 50000 - 3000 - 16100 = 30900
      expect(ordinary).toBe(30900);
      expect(short).toBe(0);
      expect(long).toBe(0);
    });

    test("should cap capital loss deduction at 1500 for Married Filing Separately", () => {
      const [ordinary, short, long] = adjustIncomes({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.MARRIED_FILING_SEPARATELY.name,
        ordinaryIncome: 50000,
        shortTermCapitalGains: -5000,
        longTermCapitalGains: 0,
        deductionType: DeductionTypeEnum.STANDARD.name,
      });
      // 50000 - 1500 - 16100 = 32400
      expect(ordinary).toBe(32400);
      expect(short).toBe(0);
      expect(long).toBe(0);
    });
  });

  // --- calculateDeduction Tests ---
  describe("calculateDeduction", () => {
    test("should return standard deduction for federal single filer", () => {
      const deduction = calculateDeduction({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        deductionType: DeductionTypeEnum.STANDARD.name,
        itemizedDeduction: 10000,
      });
      expect(deduction).toBe(
        FEDERAL_STANDARD_DEDUCTIONS[2026][FilingStatusEnum.SINGLE.name],
      );
    });

    test("should return standard deduction for California married filing jointly", () => {
      const deduction = calculateDeduction({
        jurisdiction: JurisdictionEnum.CALIFORNIA.name,
        filingStatus: FilingStatusEnum.MARRIED_FILING_JOINTLY.name,
        deductionType: DeductionTypeEnum.STANDARD.name,
        itemizedDeduction: 10000,
      });
      expect(deduction).toBe(
        STATE_STANDARD_DEDUCTION_AMOUNTS[2026][
          JurisdictionEnum.CALIFORNIA.name
        ][FilingStatusEnum.MARRIED_FILING_JOINTLY.name],
      );
    });

    test("should ensure Vermont HOH standard deduction exceeds Single standard deduction", () => {
      const single = calculateDeduction({
        jurisdiction: JurisdictionEnum.VERMONT.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
      });
      const hoh = calculateDeduction({
        jurisdiction: JurisdictionEnum.VERMONT.name,
        filingStatus: FilingStatusEnum.HEAD_OF_HOUSEHOLD.name,
      });
      expect(single).toBe(7850);
      expect(hoh).toBe(11800);
      expect(hoh).toBeGreaterThan(single);
    });

    test("should return itemized deduction when selected", () => {
      const deduction = calculateDeduction({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        deductionType: DeductionTypeEnum.ITEMIZED.name,
        itemizedDeduction: 20000,
      });
      expect(deduction).toBe(20000);
    });

    test("should return 0 if itemized deduction is 0", () => {
      const deduction = calculateDeduction({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        deductionType: DeductionTypeEnum.ITEMIZED.name,
        itemizedDeduction: 0,
      });
      expect(deduction).toBe(0);
    });
  });

  // --- calculateIncomeTax Tests ---
  describe("calculateIncomeTax", () => {
    test("should calculate federal income tax for single filer in lowest bracket", () => {
      const tax = calculateIncomeTax({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        ordinaryIncome: 5000,
        shortTermCapitalGains: 0,
        longTermCapitalGains: 0,
      });
      expect(tax).toBeCloseTo(5000 * 0.1); // 10% bracket
    });

    test("should calculate federal income tax for single filer spanning multiple brackets", () => {
      const tax = calculateIncomeTax({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        ordinaryIncome: 40000,
        shortTermCapitalGains: 0,
        longTermCapitalGains: 0,
      });
      // 12400 * 0.10 = 1240
      // (40000 - 12400) * 0.12 = 27600 * 0.12 = 3312
      // Total = 1240 + 3312 = 4552
      expect(tax).toBeCloseTo(4552);
    });

    test("should calculate federal income tax for married filing jointly in highest bracket", () => {
      const tax = calculateIncomeTax({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.MARRIED_FILING_JOINTLY.name,
        ordinaryIncome: 700000,
        shortTermCapitalGains: 0,
        longTermCapitalGains: 0,
      });
      // 24800 * 0.10 = 2480
      // (100800 - 24800) * 0.12 = 9120
      // (211400 - 100800) * 0.22 = 24332
      // (403550 - 211400) * 0.24 = 46116
      // (512450 - 403550) * 0.32 = 34848
      // (700000 - 512450) * 0.35 = 65642.5
      // Total = 182538.5
      expect(tax).toBeCloseTo(182538.5);
    });

    test("should include long-term capital gains for California income tax", () => {
      const tax = calculateIncomeTax({
        jurisdiction: JurisdictionEnum.CALIFORNIA.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        ordinaryIncome: 50000,
        shortTermCapitalGains: 0,
        longTermCapitalGains: 10000,
      });
      // 11456 * 0.01 + 15701 * 0.02 + 15704 * 0.04 + 16637 * 0.06 + 502 * 0.08 = 2095.12
      expect(tax).toBeCloseTo(2095.12);
    });

    test("should include long-term capital gains for non-CA state income tax (New York)", () => {
      const taxWithoutLtcg = calculateIncomeTax({
        jurisdiction: JurisdictionEnum.NEW_YORK.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        ordinaryIncome: 50000,
        shortTermCapitalGains: 0,
        longTermCapitalGains: 0,
      });
      const taxWithLtcg = calculateIncomeTax({
        jurisdiction: JurisdictionEnum.NEW_YORK.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        ordinaryIncome: 50000,
        shortTermCapitalGains: 0,
        longTermCapitalGains: 10000,
      });
      expect(taxWithLtcg).toBeGreaterThan(taxWithoutLtcg);
    });

    test("should differentiate Maryland Single vs Married Filing Jointly brackets", () => {
      const singleTax = calculateIncomeTax({
        jurisdiction: JurisdictionEnum.MARYLAND.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        ordinaryIncome: 130000,
      });
      const mfjTax = calculateIncomeTax({
        jurisdiction: JurisdictionEnum.MARYLAND.name,
        filingStatus: FilingStatusEnum.MARRIED_FILING_JOINTLY.name,
        ordinaryIncome: 130000,
      });
      expect(singleTax).toBeGreaterThan(mfjTax);
    });

    test("should return 0 for zero applicable income", () => {
      const tax = calculateIncomeTax({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        ordinaryIncome: 0,
        shortTermCapitalGains: 0,
        longTermCapitalGains: 0,
      });
      expect(tax).toBe(0);
    });
  });

  // --- calculateLongTermCapitalGainsTax Tests ---
  describe("calculateLongTermCapitalGainsTax", () => {
    test("should calculate federal long-term capital gains tax for single filer", () => {
      const tax = calculateLongTermCapitalGainsTax({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        ordinaryIncome: 40000,
        shortTermCapitalGains: 0,
        longTermCapitalGains: 10000,
      });
      // Accounted income: 40000. Bracket ends: 49450 (0%), 545500 (15%)
      // Gains in 0% bracket: 49450 - 40000 = 9450
      // Remaining gains: 10000 - 9450 = 550
      // Tax: 550 * 0.15 = 82.5
      expect(tax).toBeCloseTo(82.5);
    });

    test("should calculate federal long-term capital gains tax spanning multiple brackets", () => {
      const tax = calculateLongTermCapitalGainsTax({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        ordinaryIncome: 30000,
        shortTermCapitalGains: 0,
        longTermCapitalGains: 100000,
      });
      // Accounted income: 30000. Bracket ends: 49450 (0%), 545500 (15%)
      // Gains in 0% bracket: 49450 - 30000 = 19450
      // Remaining gains: 100000 - 19450 = 80550
      // Tax: 80550 * 0.15 = 12082.5
      expect(tax).toBeCloseTo(12082.5);
    });

    test("should calculate Washington state LTCG excise tax above $290,000 threshold", () => {
      expect(
        calculateLongTermCapitalGainsTax({
          jurisdiction: JurisdictionEnum.WASHINGTON.name,
          filingStatus: FilingStatusEnum.SINGLE.name,
          ordinaryIncome: 100000,
          longTermCapitalGains: 250000,
        }),
      ).toBe(0);

      expect(
        calculateLongTermCapitalGainsTax({
          jurisdiction: JurisdictionEnum.WASHINGTON.name,
          filingStatus: FilingStatusEnum.SINGLE.name,
          ordinaryIncome: 100000,
          longTermCapitalGains: 500000,
        }),
      ).toBeCloseTo(210000 * 0.07);

      expect(
        calculateLongTermCapitalGainsTax({
          jurisdiction: JurisdictionEnum.WASHINGTON.name,
          filingStatus: FilingStatusEnum.SINGLE.name,
          ordinaryIncome: 100000,
          longTermCapitalGains: 1500000,
        }),
      ).toBeCloseTo(1000000 * 0.07 + 210000 * 0.099);
    });

    test("should return 0 for jurisdictions that treat LTCG as ordinary income", () => {
      const tax = calculateLongTermCapitalGainsTax({
        jurisdiction: JurisdictionEnum.CALIFORNIA.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        ordinaryIncome: 50000,
        shortTermCapitalGains: 0,
        longTermCapitalGains: 10000,
      });
      expect(tax).toBe(0);
    });

    test("should return 0 if no long-term capital gains", () => {
      const tax = calculateLongTermCapitalGainsTax({
        jurisdiction: JurisdictionEnum.FEDERAL.name,
        filingStatus: FilingStatusEnum.SINGLE.name,
        ordinaryIncome: 50000,
        shortTermCapitalGains: 0,
        longTermCapitalGains: 0,
      });
      expect(tax).toBe(0);
    });
  });

  // --- calculateSocialSecurityTax Tests ---
  // Expected amounts follow the 2026 Form 6251.
  describe("Alternative Minimum Tax", () => {
    const amt = (filingStatus, incomes) =>
      calculateTax({ jurisdiction: "federal", filingStatus, ...incomes })[
        "Alternative Minimum Tax"
      ];

    test("applies when gains use up the exemption", () => {
      // Income of 750,000 leaves no exemption, so wages owe
      // 244,500 * 26% + 5,500 * 28% = 65,110 instead of 51,304
      const incomes = { ordinaryIncome: 250000, longTermCapitalGains: 500000 };
      expect(amt("single", incomes)).toBeCloseTo(13806);
      const result = calculateTax({
        jurisdiction: "federal",
        filingStatus: "single",
        ...incomes,
      });
      const { "Total Tax": total, ...taxes } = result;
      expect(total).toBeCloseTo(
        Object.values(taxes).reduce((sum, tax) => sum + tax, 0),
      );
    });

    test("shrinks the exemption by 50 cents per dollar over the start", () => {
      // 100,000 over $500,000 leaves 40,100 of exemption:
      // 209,900 * 26% = 54,574 instead of 51,304
      expect(
        amt("single", { ordinaryIncome: 250000, longTermCapitalGains: 350000 }),
      ).toBeCloseTo(3270);
    });

    test("adds to a separate filer's income once their exemption is gone", () => {
      // 700,000 + 29,900; wages owe 122,250 * 26% + 7,650 * 28% = 33,927
      // instead of 13,170
      expect(
        amt("married-filing-separately", {
          ordinaryIncome: 100000,
          longTermCapitalGains: 600000,
        }),
      ).toBeCloseTo(20757);
    });

    test.each(Object.values(FilingStatusEnum).map(({ name }) => name))(
      "never applies to wages alone (%s)",
      (filingStatus) => {
        for (let wages = 0; wages <= 2000000; wages += 10000) {
          expect(amt(filingStatus, { ordinaryIncome: wages })).toBe(0);
        }
      },
    );
  });

  describe("calculateSocialSecurityTax", () => {
    test("should calculate social security tax below the cap", () => {
      const tax = calculateSocialSecurityTax(100000);
      expect(tax).toBeCloseTo(100000 * 0.062);
    });

    test("should cap social security tax at 184500", () => {
      const tax = calculateSocialSecurityTax(200000);
      expect(tax).toBeCloseTo(184500 * 0.062);
    });

    test("should return 0 for zero income", () => {
      const tax = calculateSocialSecurityTax(0);
      expect(tax).toBe(0);
    });
  });

  // --- calculateMedicareTax Tests ---
  describe("calculateMedicareTax", () => {
    test("should calculate medicare tax below additional tax threshold", () => {
      const tax = calculateMedicareTax(FilingStatusEnum.SINGLE.name, 150000);
      expect(tax).toBeCloseTo(150000 * 0.0145);
    });

    test("should calculate medicare tax with additional tax for single filer", () => {
      const tax = calculateMedicareTax(FilingStatusEnum.SINGLE.name, 250000);
      // 250000 * 0.0145 + (250000 - 200000) * 0.009
      // 3625 + 50000 * 0.009 = 3625 + 450 = 4075
      expect(tax).toBeCloseTo(4075);
    });

    test("should calculate medicare tax with additional tax for married filing jointly", () => {
      const tax = calculateMedicareTax(
        FilingStatusEnum.MARRIED_FILING_JOINTLY.name,
        300000,
      );
      // 300000 * 0.0145 + (300000 - 250000) * 0.009
      // 4350 + 50000 * 0.009 = 4350 + 450 = 4800
      expect(tax).toBeCloseTo(4800);
    });

    test("should return 0 for zero income", () => {
      const tax = calculateMedicareTax(FilingStatusEnum.SINGLE.name, 0);
      expect(tax).toBe(0);
    });
  });

  // --- calculateAdditionalMedicareTax Tests ---
  describe("calculateAdditionalMedicareTax", () => {
    test("should calculate additional medicare tax for single filer above threshold", () => {
      const tax = calculateAdditionalMedicareTax(
        FilingStatusEnum.SINGLE.name,
        250000,
      );
      expect(tax).toBeCloseTo(50000 * 0.009);
    });

    test("should return 0 for single filer below threshold", () => {
      const tax = calculateAdditionalMedicareTax(
        FilingStatusEnum.SINGLE.name,
        150000,
      );
      expect(tax).toBe(0);
    });

    test("should calculate additional medicare tax for married filing jointly above threshold", () => {
      const tax = calculateAdditionalMedicareTax(
        FilingStatusEnum.MARRIED_FILING_JOINTLY.name,
        300000,
      );
      expect(tax).toBeCloseTo(50000 * 0.009);
    });

    test("should return 0 for married filing jointly below threshold", () => {
      const tax = calculateAdditionalMedicareTax(
        FilingStatusEnum.MARRIED_FILING_JOINTLY.name,
        200000,
      );
      expect(tax).toBe(0);
    });

    test("should apply 125000 threshold for married filing separately", () => {
      const tax = calculateAdditionalMedicareTax(
        FilingStatusEnum.MARRIED_FILING_SEPARATELY.name,
        200000,
      );
      expect(tax).toBeCloseTo(75000 * 0.009);
    });
  });

  // --- calculateNetInvestmentIncomeTax Tests ---
  describe("calculateNetInvestmentIncomeTax", () => {
    test("should calculate net investment income tax for single filer", () => {
      const tax = calculateNetInvestmentIncomeTax(
        FilingStatusEnum.SINGLE.name,
        150000,
        100000,
      );
      // Threshold: 200000. Min(150000 + 100000 - 200000, 100000) = Min(50000, 100000) = 50000
      expect(tax).toBeCloseTo(50000 * 0.038);
    });

    test("should calculate net investment income tax for married filing jointly", () => {
      const tax = calculateNetInvestmentIncomeTax(
        FilingStatusEnum.MARRIED_FILING_JOINTLY.name,
        200000,
        100000,
      );
      // Threshold: 250000. Min(200000 + 100000 - 250000, 100000) = Min(50000, 100000) = 50000
      expect(tax).toBeCloseTo(50000 * 0.038);
    });

    test("should return 0 if income + capital gains is below threshold", () => {
      const tax = calculateNetInvestmentIncomeTax(
        FilingStatusEnum.SINGLE.name,
        100000,
        50000,
      );
      // Threshold: 200000. 100000 + 50000 = 150000 (below threshold)
      expect(tax).toBe(0);
    });

    test("should return 0 if capital gains are 0", () => {
      const tax = calculateNetInvestmentIncomeTax(
        FilingStatusEnum.SINGLE.name,
        250000,
        0,
      );
      expect(tax).toBe(0);
    });
  });
});

describe("2027 federal tax", () => {
  const tax = (inputs) =>
    calculateTax({
      taxYear: 2027,
      jurisdiction: "federal",
      filingStatus: "single",
      ...inputs,
    });

  test("uses the 2027 deduction, brackets and Social Security cap", () => {
    const taxes = tax({ ordinaryIncome: 200000 });
    // 183,400 taxable
    expect(taxes["Federal Income Tax"]).toBeCloseTo(
      1280 + 0.12 * 39225 + 0.22 * 57100 + 0.24 * 74275,
    );
    expect(taxes["Social Security Tax"]).toBeCloseTo(192300 * 0.062);
  });

  test("uses the 2027 long-term gains brackets", () => {
    // 70,000 of gains after the deduction, 51,050 of it untaxed
    expect(
      tax({ ordinaryIncome: 0, longTermCapitalGains: 86600 })["Total Tax"],
    ).toBeCloseTo(0.15 * (70000 - 51050));
  });
});
