export interface GpsSignalBlindspotStatus {
  offlineMins: number;
  unit: 'mins';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Detects potential GPS jammer tampering or hardware disconnection events.
 */
export function evaluateGpsSignalBlindspot(value: number): GpsSignalBlindspotStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('offlineMins must be a non-negative finite number');
  }
  if (value >= 90) {
    return { offlineMins: value, unit: 'mins', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 30) {
    return { offlineMins: value, unit: 'mins', severity: 'WARNING', actionRequired: false };
  }
  return { offlineMins: value, unit: 'mins', severity: 'NORMAL', actionRequired: false };
}
