export interface HarshCorneringGforceStatus {
  lateralG: number;
  unit: 'G';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Flags sustained lateral acceleration events risking tyre sidewall wear.
 */
export function evaluateHarshCorneringGforce(value: number): HarshCorneringGforceStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('lateralG must be a non-negative finite number');
  }
  if (value >= 0.7) {
    return { lateralG: value, unit: 'G', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 0.45) {
    return { lateralG: value, unit: 'G', severity: 'WARNING', actionRequired: false };
  }
  return { lateralG: value, unit: 'G', severity: 'NORMAL', actionRequired: false };
}
