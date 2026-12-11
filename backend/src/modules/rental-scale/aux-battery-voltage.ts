export interface AuxBatteryVoltageStatus {
  voltageV: number;
  unit: 'V';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Detects weak 12V batteries risking no-start customer incidents.
 */
export function evaluateAuxBatteryVoltage(value: number): AuxBatteryVoltageStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('voltageV must be a non-negative finite number');
  }
  if (value <= 11.5) {
    return { voltageV: value, unit: 'V', severity: 'CRITICAL', actionRequired: true };
  }
  if (value <= 12.1) {
    return { voltageV: value, unit: 'V', severity: 'WARNING', actionRequired: false };
  }
  return { voltageV: value, unit: 'V', severity: 'NORMAL', actionRequired: false };
}
