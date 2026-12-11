export interface EvThermalPackStatus {
  packTempC: number;
  unit: 'C';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Alerts fleet ops when traction pack temperature exceeds safe fast-charge bands.
 */
export function evaluateEvThermalPack(value: number): EvThermalPackStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('packTempC must be a non-negative finite number');
  }
  if (value >= 55) {
    return { packTempC: value, unit: 'C', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 45) {
    return { packTempC: value, unit: 'C', severity: 'WARNING', actionRequired: false };
  }
  return { packTempC: value, unit: 'C', severity: 'NORMAL', actionRequired: false };
}
