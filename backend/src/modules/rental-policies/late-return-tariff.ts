export interface LateReturnFeeSummary {
  lateMinutes: number;
  billableLateHours: number;
  lateFeeInr: number;
}

/**
 * Calculates overdue return charges after a 30-minute grace window at 1.5x base hourly rate.
 */
export function computeLateReturnTariff(lateMinutes: number, baseHourlyRateInr: number): LateReturnFeeSummary {
  if (lateMinutes < 0 || baseHourlyRateInr <= 0) throw new Error('Invalid late duration or hourly rate');
  if (lateMinutes <= 30) {
    return { lateMinutes, billableLateHours: 0, lateFeeInr: 0 };
  }
  const billableLateHours = Math.ceil((lateMinutes - 30) / 60);
  const lateFeeInr = Math.round(billableLateHours * baseHourlyRateInr * 1.5);
  return { lateMinutes, billableLateHours, lateFeeInr };
}
