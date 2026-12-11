export interface TransmissionOilTempStatus {
  atfTempC: number;
  unit: 'C';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Flags excessive dual-clutch/AT fluid temperatures on mountain grades.
 */
export function evaluateTransmissionOilTemp(value: number): TransmissionOilTempStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('atfTempC must be a non-negative finite number');
  }
  if (value >= 130) {
    return { atfTempC: value, unit: 'C', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 115) {
    return { atfTempC: value, unit: 'C', severity: 'WARNING', actionRequired: false };
  }
  return { atfTempC: value, unit: 'C', severity: 'NORMAL', actionRequired: false };
}
