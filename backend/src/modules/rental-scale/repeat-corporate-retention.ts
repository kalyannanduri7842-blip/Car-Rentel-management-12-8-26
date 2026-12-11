export interface RepeatCorporateRetentionKpi {
  retainedClients: number;
  priorClients: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Tracks retained active corporate accounts quarter-over-quarter.
 */
export function computeRepeatCorporateRetention(retainedClients: number, priorClients: number): RepeatCorporateRetentionKpi {
  if (retainedClients < 0 || priorClients <= 0) {
    throw new Error('retainedClients must be non-negative and priorClients strictly positive');
  }
  const ratePct = Number(((retainedClients / priorClients) * 100).toFixed(2));
  return {
    retainedClients,
    priorClients,
    ratePct,
    meetsTarget: ratePct >= 85,
  };
}
