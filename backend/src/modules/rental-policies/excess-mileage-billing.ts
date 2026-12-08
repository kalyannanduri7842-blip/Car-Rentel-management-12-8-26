export interface ExcessMileageReport {
  drivenKm: number;
  allowedKmWithGrace: number;
  billableExcessKm: number;
  excessFeeInr: number;
}

/**
 * Calculates mileage overage fees beyond included allowance and 10 km return grace buffer.
 */
export function computeExcessMileageFee(
  odometerStartKm: number,
  odometerEndKm: number,
  includedKm: number,
  perKmRateInr: number,
  graceKm = 10
): ExcessMileageReport {
  if (odometerEndKm < odometerStartKm) throw new Error('Closing odometer cannot be less than opening odometer');
  if (includedKm < 0 || perKmRateInr < 0) throw new Error('Allowance and rate must be non-negative');

  const drivenKm = odometerEndKm - odometerStartKm;
  const allowedKmWithGrace = includedKm + graceKm;
  const billableExcessKm = Math.max(0, drivenKm - allowedKmWithGrace);
  return {
    drivenKm,
    allowedKmWithGrace,
    billableExcessKm,
    excessFeeInr: Number((billableExcessKm * perKmRateInr).toFixed(2)),
  };
}
