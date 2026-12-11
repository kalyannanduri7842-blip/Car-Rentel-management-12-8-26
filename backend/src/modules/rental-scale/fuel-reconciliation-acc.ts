export interface FuelReconciliationAccKpi {
  matchedReturns: number;
  auditedReturns: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Measures digital fuel-level sync accuracy across returns.
 */
export function computeFuelReconciliationAcc(matchedReturns: number, auditedReturns: number): FuelReconciliationAccKpi {
  if (matchedReturns < 0 || auditedReturns <= 0) {
    throw new Error('matchedReturns must be non-negative and auditedReturns strictly positive');
  }
  const ratePct = Number(((matchedReturns / auditedReturns) * 100).toFixed(2));
  return {
    matchedReturns,
    auditedReturns,
    ratePct,
    meetsTarget: ratePct >= 94,
  };
}
