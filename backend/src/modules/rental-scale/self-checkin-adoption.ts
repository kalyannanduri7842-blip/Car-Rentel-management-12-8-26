export interface SelfCheckinAdoptionKpi {
  mobileCheckins: number;
  totalCheckins: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Measures bookings completed via mobile KYC & geo-selfie flow.
 */
export function computeSelfCheckinAdoption(mobileCheckins: number, totalCheckins: number): SelfCheckinAdoptionKpi {
  if (mobileCheckins < 0 || totalCheckins <= 0) {
    throw new Error('mobileCheckins must be non-negative and totalCheckins strictly positive');
  }
  const ratePct = Number(((mobileCheckins / totalCheckins) * 100).toFixed(2));
  return {
    mobileCheckins,
    totalCheckins,
    ratePct,
    meetsTarget: ratePct >= 60,
  };
}
