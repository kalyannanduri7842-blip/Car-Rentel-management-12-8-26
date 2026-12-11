export interface SubscriptionFeeSplitSplit {
  leaseAmortizationInr: number;
  maintenanceFundInr: number;
  insuranceAndMarginInr: number;
}

/**
 * Allocates monthly subscriber EMI into lease amortization, maintenance, and cover.
 */
export function allocateSubscriptionFeeSplit(grossAmount: number): SubscriptionFeeSplitSplit {
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    throw new Error('grossAmount must be non-negative');
  }
  const leaseAmortizationInr = Number((grossAmount * (62 / 100)).toFixed(2));
  const maintenanceFundInr = Number((grossAmount * (22 / 100)).toFixed(2));
  const insuranceAndMarginInr = Number(Math.max(0, grossAmount - leaseAmortizationInr - maintenanceFundInr).toFixed(2));
  return { leaseAmortizationInr, maintenanceFundInr, insuranceAndMarginInr };
}
