export interface DamageSettlementSplitSplit {
  bodyshopPayoutInr: number;
  towingRecoveryInr: number;
  adminHandlingInr: number;
}

/**
 * Allocates recovered claim payouts into bodyshop bill, towing, and admin.
 */
export function allocateDamageSettlementSplit(grossAmount: number): DamageSettlementSplitSplit {
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    throw new Error('grossAmount must be non-negative');
  }
  const bodyshopPayoutInr = Number((grossAmount * (78 / 100)).toFixed(2));
  const towingRecoveryInr = Number((grossAmount * (12 / 100)).toFixed(2));
  const adminHandlingInr = Number(Math.max(0, grossAmount - bodyshopPayoutInr - towingRecoveryInr).toFixed(2));
  return { bodyshopPayoutInr, towingRecoveryInr, adminHandlingInr };
}
