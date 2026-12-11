export interface CabinCo2DrowsinessStatus {
  cabinCo2Ppm: number;
  unit: 'PPM';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Alerts chauffeur cabins when CO2 PPM crosses drowsiness thresholds.
 */
export function evaluateCabinCo2Drowsiness(value: number): CabinCo2DrowsinessStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('cabinCo2Ppm must be a non-negative finite number');
  }
  if (value >= 1800) {
    return { cabinCo2Ppm: value, unit: 'PPM', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 1200) {
    return { cabinCo2Ppm: value, unit: 'PPM', severity: 'WARNING', actionRequired: false };
  }
  return { cabinCo2Ppm: value, unit: 'PPM', severity: 'NORMAL', actionRequired: false };
}
