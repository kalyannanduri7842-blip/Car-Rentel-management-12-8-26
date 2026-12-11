export interface NoshowShrinkageKpiKpi {
  noShowCount: number;
  totalConfirmed: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Tracks booked pickups ending in customer no-show below 6% SLA.
 */
export function computeNoshowShrinkageKpi(noShowCount: number, totalConfirmed: number): NoshowShrinkageKpiKpi {
  if (noShowCount < 0 || totalConfirmed <= 0) {
    throw new Error('noShowCount must be non-negative and totalConfirmed strictly positive');
  }
  const ratePct = Number(((noShowCount / totalConfirmed) * 100).toFixed(2));
  return {
    noShowCount,
    totalConfirmed,
    ratePct,
    meetsTarget: ratePct <= 6,
  };
}
