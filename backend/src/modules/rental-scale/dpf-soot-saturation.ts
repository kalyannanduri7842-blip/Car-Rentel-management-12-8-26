export interface DpfSootSaturationStatus {
  sootLoadPct: number;
  unit: '%';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Monitors diesel SUV DPF saturation percentage before limp-mode triggers.
 */
export function evaluateDpfSootSaturation(value: number): DpfSootSaturationStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('sootLoadPct must be a non-negative finite number');
  }
  if (value >= 92) {
    return { sootLoadPct: value, unit: '%', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 75) {
    return { sootLoadPct: value, unit: '%', severity: 'WARNING', actionRequired: false };
  }
  return { sootLoadPct: value, unit: '%', severity: 'NORMAL', actionRequired: false };
}
