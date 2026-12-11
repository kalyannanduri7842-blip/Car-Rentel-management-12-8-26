export interface DamageClaimRecoveryKpi {
  recoveredInr: number;
  grossRepairInr: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Tracks insurer + deductible recovered vs gross workshop repair spend.
 */
export function computeDamageClaimRecovery(recoveredInr: number, grossRepairInr: number): DamageClaimRecoveryKpi {
  if (recoveredInr < 0 || grossRepairInr <= 0) {
    throw new Error('recoveredInr must be non-negative and grossRepairInr strictly positive');
  }
  const ratePct = Number(((recoveredInr / grossRepairInr) * 100).toFixed(2));
  return {
    recoveredInr,
    grossRepairInr,
    ratePct,
    meetsTarget: ratePct >= 88,
  };
}
