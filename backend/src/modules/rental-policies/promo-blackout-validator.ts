export interface PromoRuleInput {
  bookingAmount: number;
  pickupDateYmd: string;
  blackoutDatesYmd: string[];
  discountPct: number;
  maxDiscountInr: number;
  minSpendInr: number;
}

export interface PromoValidationResult {
  valid: boolean;
  discountInr: number;
  reason?: string;
}

/**
 * Validates rental coupon eligibility against blackout dates, minimum subtotal, and max discount cap.
 */
export function evaluatePromoCoupon(rule: PromoRuleInput): PromoValidationResult {
  if (rule.blackoutDatesYmd.includes(rule.pickupDateYmd)) {
    return { valid: false, discountInr: 0, reason: `Coupon blocked on peak blackout date ${rule.pickupDateYmd}` };
  }
  if (rule.bookingAmount < rule.minSpendInr) {
    return { valid: false, discountInr: 0, reason: `Minimum spend INR ${rule.minSpendInr} not met` };
  }
  const discountInr = Math.round(Math.min(rule.maxDiscountInr, (rule.bookingAmount * rule.discountPct) / 100));
  return { valid: true, discountInr };
}
