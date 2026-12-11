export interface AdblueDefLevelStatus {
  defLevelPct: number;
  unit: '%';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Prevents fleet dispatch if AdBlue range drops below no-restart lockout.
 */
export function evaluateAdblueDefLevel(value: number): AdblueDefLevelStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('defLevelPct must be a non-negative finite number');
  }
  if (value <= 8) {
    return { defLevelPct: value, unit: '%', severity: 'CRITICAL', actionRequired: true };
  }
  if (value <= 18) {
    return { defLevelPct: value, unit: '%', severity: 'WARNING', actionRequired: false };
  }
  return { defLevelPct: value, unit: '%', severity: 'NORMAL', actionRequired: false };
}
