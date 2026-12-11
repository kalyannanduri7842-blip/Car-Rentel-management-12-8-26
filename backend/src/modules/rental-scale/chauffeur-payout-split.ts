export interface ChauffeurPayoutSplitSplit {
  driverWageInr: number;
  fuelAllowanceInr: number;
  opsMarginInr: number;
}

/**
 * Allocates chauffeur booking fare across driver base, fuel pool, and ops.
 */
export function allocateChauffeurPayoutSplit(grossAmount: number): ChauffeurPayoutSplitSplit {
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    throw new Error('grossAmount must be non-negative');
  }
  const driverWageInr = Number((grossAmount * (65 / 100)).toFixed(2));
  const fuelAllowanceInr = Number((grossAmount * (20 / 100)).toFixed(2));
  const opsMarginInr = Number(Math.max(0, grossAmount - driverWageInr - fuelAllowanceInr).toFixed(2));
  return { driverWageInr, fuelAllowanceInr, opsMarginInr };
}
