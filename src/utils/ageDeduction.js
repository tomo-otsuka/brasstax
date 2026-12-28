import { DeductionTypeEnum, FilingStatusEnum, TAX_YEAR } from "../constants";
import { AGE_65_DEDUCTION, SENIOR_DEDUCTION } from "../data/federalTaxData";

/** How many people file on a return. */
export const countFilers = (filingStatus) =>
  filingStatus === FilingStatusEnum.MARRIED_FILING_JOINTLY.name ? 2 : 1;

/**
 * The temporary federal senior deduction for `people65` filers who are 65 or
 * older. `income` is their adjusted gross income.
 */
export function calculateSeniorDeduction({ filingStatus, people65, income }) {
  if (filingStatus === FilingStatusEnum.MARRIED_FILING_SEPARATELY.name) {
    return 0;
  }
  const { amount, rate, start } = SENIOR_DEDUCTION;
  const people = Math.min(people65, countFilers(filingStatus));
  return (
    people *
    Math.max(0, amount - rate * Math.max(0, income - start[filingStatus]))
  );
}

/**
 * Federal deductions for `people65` filers who are 65 or older: the addition to
 * the standard deduction and the senior deduction.
 */
export function calculateAgeDeduction({
  taxYear = TAX_YEAR,
  filingStatus,
  deductionType,
  people65,
  income,
}) {
  const people = Math.min(people65, countFilers(filingStatus));
  const standard =
    deductionType === DeductionTypeEnum.STANDARD.name
      ? people * AGE_65_DEDUCTION[taxYear][filingStatus]
      : 0;
  return (
    standard + calculateSeniorDeduction({ filingStatus, people65, income })
  );
}
