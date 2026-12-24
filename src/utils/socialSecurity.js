const EARLIEST_AGE = 62;
const LATEST_AGE = 70;

/** Full retirement ages for people who can still be deciding when to claim. */
export const FULL_RETIREMENT_AGES = {
  67: {
    months: 67 * 12,
    label: "67",
    born: "born 1960 or later",
    reductionAt62: 30,
  },
  "66-10": {
    months: 66 * 12 + 10,
    label: "66 and 10 months",
    born: "born 1959",
    reductionAt62: 29.2,
  },
  "66-8": {
    months: 66 * 12 + 8,
    label: "66 and 8 months",
    born: "born 1958",
    reductionAt62: 28.3,
  },
  "66-6": {
    months: 66 * 12 + 6,
    label: "66 and 6 months",
    born: "born 1957",
    reductionAt62: 27.5,
  },
};

/** "78 and 8 months", or just "78" for a whole year. */
export function formatAge(totalMonths) {
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  if (months === 0) return String(years);
  return `${years} and ${months} ${months === 1 ? "month" : "months"}`;
}

/**
 * Share of the full benefit paid when claiming `monthsEarly` before full
 * retirement age: 5/9 of 1% off for each of the first 36 months, then 5/12
 * of 1% for each month beyond that.
 */
const earlyFactor = (monthsEarly) =>
  1 -
  (Math.min(monthsEarly, 36) * 5) / 900 -
  (Math.max(monthsEarly - 36, 0) * 5) / 1200;

/** Waiting adds 2/3 of 1% for each month past full retirement age. */
const delayedFactor = (monthsLate) => 1 + (monthsLate * 2) / 300;

/** First age, in months, at which the later claim has paid more in total. */
function breakEvenMonths(early, late, endMonths) {
  if (!(late.benefit > early.benefit)) return null;
  const crossing =
    (late.benefit * late.start - early.benefit * early.start) /
    (late.benefit - early.benefit);
  // The epsilon keeps a tie at a whole month from being lost to rounding.
  const months = Math.floor(crossing + 1e-6) + 1;
  return months <= endMonths ? months : null;
}

/**
 * Total lifetime benefits for claiming at 62, full retirement age and 70, in
 * today's dollars. Cost-of-living raises are left out because they only keep
 * benefits level with inflation.
 *
 * @param {object} params
 * @param {number} params.pia Primary insurance amount (monthly benefit at FRA)
 * @param {number} params.fraMonths Full retirement age, in months
 * @param {number} params.lifeExpectancy Birthday until which benefits are paid
 */
export function calculateClaimingScenarios({ pia, fraMonths, lifeExpectancy }) {
  const at62 = {
    start: EARLIEST_AGE * 12,
    benefit: pia * earlyFactor(fraMonths - EARLIEST_AGE * 12),
  };
  const atFra = { start: fraMonths, benefit: pia };
  const at70 = {
    start: LATEST_AGE * 12,
    benefit: pia * delayedFactor(LATEST_AGE * 12 - fraMonths),
  };

  const endMonths = Math.round(lifeExpectancy * 12);
  const totalBy = (claim, months) =>
    claim.benefit * Math.max(0, months - claim.start);

  const labels = [];
  for (let age = EARLIEST_AGE; age * 12 <= endMonths; age++) labels.push(age);
  const totalsByAge = (claim) => labels.map((age) => totalBy(claim, age * 12));

  const final62 = totalBy(at62, endMonths);
  const finalFra = totalBy(atFra, endMonths);
  const final70 = totalBy(at70, endMonths);

  const highestValue = Math.max(final62, finalFra, final70);
  let bestStrategy = null;
  if (highestValue > 0) {
    if (highestValue === final62) bestStrategy = "Claim at 62";
    else if (highestValue === finalFra)
      bestStrategy = "Claim at full retirement age";
    else bestStrategy = "Claim at 70";
  }

  return {
    labels,
    data62: totalsByAge(at62),
    dataFra: totalsByAge(atFra),
    data70: totalsByAge(at70),
    benefit62: at62.benefit,
    benefitFra: atFra.benefit,
    benefit70: at70.benefit,
    final62,
    finalFra,
    final70,
    bestStrategy,
    highestValue,
    breakEven62vsFra: breakEvenMonths(at62, atFra, endMonths),
    breakEvenFravs70: breakEvenMonths(atFra, at70, endMonths),
  };
}
