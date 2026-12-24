/**
 * Cumulative lifetime benefits for claiming at 62, FRA and 70.
 *
 * @param {object} params
 * @param {number} params.pia Primary Insurance Amount (monthly benefit at FRA)
 * @param {number} params.fra Full Retirement Age (66 or 67)
 * @param {number} params.cola Annual cost-of-living adjustment, in percent
 * @param {number} params.lifeExpectancy Age through which benefits are paid
 */
export function calculateClaimingScenarios({ pia, fra, cola, lifeExpectancy }) {
  const earlyReduction = fra === 67 ? 0.7 : 0.75;
  const benefit62 = pia * earlyReduction;
  const benefitFra = pia;
  const delayYears = 70 - fra;
  const benefit70 = pia * (1 + delayYears * 0.08);

  const years = Math.max(1, lifeExpectancy - 62 + 1);
  const labels = Array.from({ length: years }, (_, i) => 62 + i);

  let cum62 = 0;
  let cumFra = 0;
  let cum70 = 0;

  const data62 = [];
  const dataFra = [];
  const data70 = [];

  labels.forEach((age) => {
    const currentYearCola = Math.pow(1 + cola / 100, age - 62);

    if (age >= 62) cum62 += benefit62 * 12 * currentYearCola;
    data62.push(cum62);

    if (age >= fra) cumFra += benefitFra * 12 * currentYearCola;
    dataFra.push(cumFra);

    if (age >= 70) cum70 += benefit70 * 12 * currentYearCola;
    data70.push(cum70);
  });

  const final62 = data62[data62.length - 1] || 0;
  const finalFra = dataFra[dataFra.length - 1] || 0;
  const final70 = data70[data70.length - 1] || 0;

  let breakEven62vsFra = null;
  let breakEvenFravs70 = null;
  labels.forEach((age, index) => {
    if (!breakEven62vsFra && dataFra[index] > data62[index])
      breakEven62vsFra = age;
    if (!breakEvenFravs70 && data70[index] > dataFra[index])
      breakEvenFravs70 = age;
  });

  let bestStrategy = "Claim at 70";
  let highestValue = final70;
  if (finalFra > highestValue) {
    bestStrategy = "Claim at full retirement age";
    highestValue = finalFra;
  }
  if (final62 > highestValue) {
    bestStrategy = "Claim at 62";
    highestValue = final62;
  }

  return {
    labels,
    data62,
    dataFra,
    data70,
    benefit62,
    benefitFra,
    benefit70,
    final62,
    finalFra,
    final70,
    bestStrategy,
    highestValue,
    breakEven62vsFra,
    breakEvenFravs70,
  };
}
