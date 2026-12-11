export interface WindshieldWiperStreaksStatus {
  ageDays: number;
  unit: 'days';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Tracks wiper service age in days for seasonal road safety.
 */
export function evaluateWindshieldWiperStreaks(value: number): WindshieldWiperStreaksStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('ageDays must be a non-negative finite number');
  }
  if (value >= 270) {
    return { ageDays: value, unit: 'days', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 180) {
    return { ageDays: value, unit: 'days', severity: 'WARNING', actionRequired: false };
  }
  return { ageDays: value, unit: 'days', severity: 'NORMAL', actionRequired: false };
}
