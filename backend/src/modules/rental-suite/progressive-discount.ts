/**
 * Evaluates progressive multi-day rental discounts for weekly and monthly durations.
 */
export function computeLongTermDiscount(days: number, dailyRate: number): { discountPct: number; netRent: number } {
  if (!Number.isInteger(days) || days <= 0 || dailyRate <= 0) throw new Error('Invalid days or rate');
  const discountPct = days >= 30 ? 22 : days >= 14 ? 15 : days >= 7 ? 10 : 0;
  const gross = days * dailyRate;
  return { discountPct, netRent: Number((gross * (1 - discountPct / 100)).toFixed(2)) };
}
