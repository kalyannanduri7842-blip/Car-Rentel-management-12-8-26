export type RenterTier = 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM';

export interface LoyaltyStatus {
  tier: RenterTier;
  pointsEarnMultiplier: number;
  freeUpgradeVouchers: number;
}

/**
 * Assigns DRIVEHUB loyalty tier and benefits from annual spend and completed rentals.
 */
export function evaluateRenterLoyalty(annualSpendInr: number, completedRentals: number): LoyaltyStatus {
  if (annualSpendInr < 0 || completedRentals < 0) throw new Error('Spend and rental count cannot be negative');
  if (annualSpendInr >= 150000 && completedRentals >= 15) {
    return { tier: 'PLATINUM', pointsEarnMultiplier: 2.0, freeUpgradeVouchers: 4 };
  }
  if (annualSpendInr >= 75000 && completedRentals >= 8) {
    return { tier: 'GOLD', pointsEarnMultiplier: 1.5, freeUpgradeVouchers: 2 };
  }
  if (annualSpendInr >= 25000 && completedRentals >= 3) {
    return { tier: 'SILVER', pointsEarnMultiplier: 1.25, freeUpgradeVouchers: 1 };
  }
  return { tier: 'BRONZE', pointsEarnMultiplier: 1.0, freeUpgradeVouchers: 0 };
}
