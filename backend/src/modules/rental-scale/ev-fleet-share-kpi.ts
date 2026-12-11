export interface EvFleetShareKpiKpi {
  evTrips: number;
  totalTrips: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Tracks active BEV bookings relative to branch total dispatches.
 */
export function computeEvFleetShareKpi(evTrips: number, totalTrips: number): EvFleetShareKpiKpi {
  if (evTrips < 0 || totalTrips <= 0) {
    throw new Error('evTrips must be non-negative and totalTrips strictly positive');
  }
  const ratePct = Number(((evTrips / totalTrips) * 100).toFixed(2));
  return {
    evTrips,
    totalTrips,
    ratePct,
    meetsTarget: ratePct >= 25,
  };
}
