export interface RsaResponseSlaKpi {
  withinSlaCount: number;
  totalRsaTickets: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Measures percentage of RSA tickets reached inside 45 minutes.
 */
export function computeRsaResponseSla(withinSlaCount: number, totalRsaTickets: number): RsaResponseSlaKpi {
  if (withinSlaCount < 0 || totalRsaTickets <= 0) {
    throw new Error('withinSlaCount must be non-negative and totalRsaTickets strictly positive');
  }
  const ratePct = Number(((withinSlaCount / totalRsaTickets) * 100).toFixed(2));
  return {
    withinSlaCount,
    totalRsaTickets,
    ratePct,
    meetsTarget: ratePct >= 90,
  };
}
