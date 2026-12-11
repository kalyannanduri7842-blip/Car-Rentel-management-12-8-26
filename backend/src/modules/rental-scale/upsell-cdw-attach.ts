export interface UpsellCdwAttachKpi {
  insuredBookings: number;
  eligibleBookings: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Tracks percentage of self-drive renters opting for protection plans.
 */
export function computeUpsellCdwAttach(insuredBookings: number, eligibleBookings: number): UpsellCdwAttachKpi {
  if (insuredBookings < 0 || eligibleBookings <= 0) {
    throw new Error('insuredBookings must be non-negative and eligibleBookings strictly positive');
  }
  const ratePct = Number(((insuredBookings / eligibleBookings) * 100).toFixed(2));
  return {
    insuredBookings,
    eligibleBookings,
    ratePct,
    meetsTarget: ratePct >= 45,
  };
}
