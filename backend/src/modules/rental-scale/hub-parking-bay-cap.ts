export interface HubParkingBayCapStatus {
  occupiedPct: number;
  unit: '%';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Triggers branch rebalancing alert when staged cars crowd parking bays.
 */
export function evaluateHubParkingBayCap(value: number): HubParkingBayCapStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('occupiedPct must be a non-negative finite number');
  }
  if (value >= 96) {
    return { occupiedPct: value, unit: '%', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 85) {
    return { occupiedPct: value, unit: '%', severity: 'WARNING', actionRequired: false };
  }
  return { occupiedPct: value, unit: '%', severity: 'NORMAL', actionRequired: false };
}
