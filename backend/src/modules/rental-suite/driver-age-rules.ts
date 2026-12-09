/**
 * Checks segment eligibility and computes young-driver daily surcharge below age 25.
 */
export function checkDriverAgeRule(
  age: number,
  licenseYears: number,
  tier: 'STANDARD' | 'LUXURY' | 'EXOTIC'
): { eligible: boolean; youngDriverDailyFee: number } {
  const minAge = tier === 'EXOTIC' ? 28 : tier === 'LUXURY' ? 25 : 21;
  const minYears = tier === 'EXOTIC' ? 5 : tier === 'LUXURY' ? 3 : 1;
  if (age < minAge || licenseYears < minYears) return { eligible: false, youngDriverDailyFee: 0 };
  return { eligible: true, youngDriverDailyFee: age < 25 ? 350 : 0 };
}
