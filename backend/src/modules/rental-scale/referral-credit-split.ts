export interface ReferralCreditSplitSplit {
  referrerRewardInr: number;
  refereeDiscountInr: number;
  programFeeInr: number;
}

/**
 * Splits referral bonus funding across referrer credit, referee discount, and ops.
 */
export function allocateReferralCreditSplit(grossAmount: number): ReferralCreditSplitSplit {
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    throw new Error('grossAmount must be non-negative');
  }
  const referrerRewardInr = Number((grossAmount * (50 / 100)).toFixed(2));
  const refereeDiscountInr = Number((grossAmount * (40 / 100)).toFixed(2));
  const programFeeInr = Number(Math.max(0, grossAmount - referrerRewardInr - refereeDiscountInr).toFixed(2));
  return { referrerRewardInr, refereeDiscountInr, programFeeInr };
}
