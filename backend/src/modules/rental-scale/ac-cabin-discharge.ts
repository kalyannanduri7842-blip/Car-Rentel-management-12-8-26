export interface AcCabinDischargeStatus {
  ventTempC: number;
  unit: 'C';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Measures vent cooling efficiency during pre-delivery cabin check.
 */
export function evaluateAcCabinDischarge(value: number): AcCabinDischargeStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('ventTempC must be a non-negative finite number');
  }
  if (value >= 15) {
    return { ventTempC: value, unit: 'C', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 11) {
    return { ventTempC: value, unit: 'C', severity: 'WARNING', actionRequired: false };
  }
  return { ventTempC: value, unit: 'C', severity: 'NORMAL', actionRequired: false };
}
