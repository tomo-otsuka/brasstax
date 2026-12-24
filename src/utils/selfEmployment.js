import {
  byStatus,
  MEDICARE_RATE,
  SOCIAL_SECURITY_RATE,
  SOCIAL_SECURITY_WAGE_BASE_LIMIT,
  TAX_YEAR,
} from "../constants";

const NET_EARNINGS_SHARE = 0.9235;
const MIN_NET_EARNINGS = 400;

/** The part of self-employment profit that self-employment tax applies to. */
export function selfEmploymentEarnings(profit) {
  const earnings = Math.max(0, profit) * NET_EARNINGS_SHARE;
  return earnings < MIN_NET_EARNINGS ? 0 : earnings;
}

/**
 * Self-employment tax: both halves of Social Security and Medicare tax.
 * `wages` are the same person's, and use up the Social Security limit first.
 */
export function calculateSelfEmploymentTax(
  profit,
  wages = 0,
  taxYear = TAX_YEAR,
) {
  const earnings = selfEmploymentEarnings(profit);
  const socialSecurityRoom = Math.max(
    0,
    SOCIAL_SECURITY_WAGE_BASE_LIMIT[taxYear] - wages,
  );
  return (
    2 * SOCIAL_SECURITY_RATE * Math.min(earnings, socialSecurityRoom) +
    2 * MEDICARE_RATE * earnings
  );
}

const QBI_RATE = 0.2;

const qbiPhaseout = (single, joint, separate) =>
  byStatus(
    { start: single, width: 75000 },
    { start: joint, width: 150000 },
    { start: separate, width: 75000 },
    { start: single, width: 75000 },
  );

// Rev. Proc. 2025-32 and 2026-35: taxable income where the deduction starts to
// shrink and the range over which it does.
const QBI_PHASEOUT = {
  2026: qbiPhaseout(201750, 403500, 201775),
  2027: qbiPhaseout(208300, 416600, 208325),
};

// Section 199A(i) and Rev. Proc. 2026-35: from 2026, the deduction is at least
// `deduction` for people with `income` or more from a business they work in.
const QBI_MINIMUM = {
  2026: { income: 1000, deduction: 400 },
  2027: { income: 1030, deduction: 415 },
};

/**
 * Qualified business income deduction for a business with no employees or
 * property, so that only the minimum is left of it once the phase-out ends.
 * `taxableIncome` is before this deduction and includes `longTermGains`.
 */
export function calculateQbiDeduction({
  taxYear = TAX_YEAR,
  filingStatus,
  businessIncome,
  taxableIncome,
  longTermGains = 0,
}) {
  const { start, width } = QBI_PHASEOUT[taxYear][filingStatus];
  const phasedOut = Math.min(1, Math.max(0, (taxableIncome - start) / width));
  const minimum = QBI_MINIMUM[taxYear];
  const calculated =
    QBI_RATE *
    Math.min(
      Math.max(0, businessIncome) * (1 - phasedOut),
      taxableIncome - Math.max(0, longTermGains),
    );
  const floor = businessIncome >= minimum.income ? minimum.deduction : 0;
  return Math.max(0, Math.min(taxableIncome, Math.max(floor, calculated)));
}
