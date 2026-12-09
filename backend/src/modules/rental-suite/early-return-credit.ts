/**
 * Computes net prorated refund for unused full rental days minus 25% retention fee.
 */
export function computeEarlyReturnCredit(bookedDays: number, usedDays: number, dailyRate: number): number {
  const unused = Math.max(0, bookedDays - Math.max(1, Math.ceil(usedDays)));
  return Number((unused * dailyRate * 0.75).toFixed(2));
}
