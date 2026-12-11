export interface FranchiseRevSplitSplit {
  partnerShareInr: number;
  platformFeeInr: number;
  insuranceReserveInr: number;
}

/**
 * Splits gross booking receipts into fleet partner share, platform fee, and reserve.
 */
export function allocateFranchiseRevSplit(grossAmount: number): FranchiseRevSplitSplit {
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    throw new Error('grossAmount must be non-negative');
  }
  const partnerShareInr = Number((grossAmount * (72 / 100)).toFixed(2));
  const platformFeeInr = Number((grossAmount * (18 / 100)).toFixed(2));
  const insuranceReserveInr = Number(Math.max(0, grossAmount - partnerShareInr - platformFeeInr).toFixed(2));
  return { partnerShareInr, platformFeeInr, insuranceReserveInr };
}
