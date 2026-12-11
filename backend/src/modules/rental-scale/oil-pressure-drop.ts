export interface OilPressureDropStatus {
  oilPsi: number;
  unit: 'PSI';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Monitors live oil pressure PSI to prevent engine seizure during trips.
 */
export function evaluateOilPressureDrop(value: number): OilPressureDropStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('oilPsi must be a non-negative finite number');
  }
  if (value <= 16) {
    return { oilPsi: value, unit: 'PSI', severity: 'CRITICAL', actionRequired: true };
  }
  if (value <= 25) {
    return { oilPsi: value, unit: 'PSI', severity: 'WARNING', actionRequired: false };
  }
  return { oilPsi: value, unit: 'PSI', severity: 'NORMAL', actionRequired: false };
}
