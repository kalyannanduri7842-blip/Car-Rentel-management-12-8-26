export interface EvCellImbalanceStatus {
  cellDeltaMv: number;
  unit: 'mV';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Detects high-voltage cell delta millivolts requiring depot balancing.
 */
export function evaluateEvCellImbalance(value: number): EvCellImbalanceStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('cellDeltaMv must be a non-negative finite number');
  }
  if (value >= 65) {
    return { cellDeltaMv: value, unit: 'mV', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 35) {
    return { cellDeltaMv: value, unit: 'mV', severity: 'WARNING', actionRequired: false };
  }
  return { cellDeltaMv: value, unit: 'mV', severity: 'NORMAL', actionRequired: false };
}
