export interface BrakePadSensorStatus {
  liningMm: number;
  unit: 'mm';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Tracks remaining brake pad lining before pad-to-rotor contact occurs.
 */
export function evaluateBrakePadSensor(value: number): BrakePadSensorStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('liningMm must be a non-negative finite number');
  }
  if (value <= 2.5) {
    return { liningMm: value, unit: 'mm', severity: 'CRITICAL', actionRequired: true };
  }
  if (value <= 4.0) {
    return { liningMm: value, unit: 'mm', severity: 'WARNING', actionRequired: false };
  }
  return { liningMm: value, unit: 'mm', severity: 'NORMAL', actionRequired: false };
}
