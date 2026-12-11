export interface CoolantThermalGuardStatus {
  coolantTempC: number;
  unit: 'C';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Monitors fleet coolant temperature spikes for preventive roadside stops.
 */
export function evaluateCoolantThermalGuard(value: number): CoolantThermalGuardStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('coolantTempC must be a non-negative finite number');
  }
  if (value >= 108) {
    return { coolantTempC: value, unit: 'C', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 98) {
    return { coolantTempC: value, unit: 'C', severity: 'WARNING', actionRequired: false };
  }
  return { coolantTempC: value, unit: 'C', severity: 'NORMAL', actionRequired: false };
}
