export interface TurnaroundWashDelayStatus {
  washDelayMins: number;
  unit: 'mins';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Monitors turnaround delay minutes between check-in and ready-line staging.
 */
export function evaluateTurnaroundWashDelay(value: number): TurnaroundWashDelayStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('washDelayMins must be a non-negative finite number');
  }
  if (value >= 90) {
    return { washDelayMins: value, unit: 'mins', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 45) {
    return { washDelayMins: value, unit: 'mins', severity: 'WARNING', actionRequired: false };
  }
  return { washDelayMins: value, unit: 'mins', severity: 'NORMAL', actionRequired: false };
}
