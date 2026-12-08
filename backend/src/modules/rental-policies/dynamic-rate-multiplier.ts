export interface DynamicQuoteRate {
  baseDailyRate: number;
  appliedMultiplier: number;
  adjustedDailyRate: number;
}

/**
 * Computes effective daily fleet tariff combining weekend uplift and high-occupancy surge multiplier.
 */
export function computeDynamicDailyRate(
  baseDailyRate: number,
  isWeekend: boolean,
  branchOccupancyPct: number
): DynamicQuoteRate {
  if (baseDailyRate <= 0) throw new Error('baseDailyRate must be positive');
  if (branchOccupancyPct < 0 || branchOccupancyPct > 100) {
    throw new Error('branchOccupancyPct must be in [0, 100]');
  }

  let multiplier = isWeekend ? 1.15 : 1.0;
  if (branchOccupancyPct >= 85) {
    multiplier += 0.2;
  } else if (branchOccupancyPct >= 70) {
    multiplier += 0.1;
  }
  const appliedMultiplier = Number(multiplier.toFixed(2));
  return {
    baseDailyRate,
    appliedMultiplier,
    adjustedDailyRate: Math.round(baseDailyRate * appliedMultiplier),
  };
}
