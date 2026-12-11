export interface ChargebackDisputeRatioStatus {
  disputePct: number;
  unit: '%';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Escalates customer risk band when chargeback ratio climbs.
 */
export function evaluateChargebackDisputeRatio(value: number): ChargebackDisputeRatioStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('disputePct must be a non-negative finite number');
  }
  if (value >= 30) {
    return { disputePct: value, unit: '%', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 15) {
    return { disputePct: value, unit: '%', severity: 'WARNING', actionRequired: false };
  }
  return { disputePct: value, unit: '%', severity: 'NORMAL', actionRequired: false };
}
