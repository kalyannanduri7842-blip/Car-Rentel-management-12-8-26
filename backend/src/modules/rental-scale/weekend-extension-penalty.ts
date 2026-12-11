export interface WeekendExtensionPenaltyBill {
  lateHours: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Applies unscheduled weekend holdover fee past 1-hour grace window.
 */
export function calculateWeekendExtensionPenalty(units: number, customRate = 450): WeekendExtensionPenaltyBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('lateHours and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 1).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 18 / 100)).toFixed(2));
  const cappedTotal = Math.min(4500, grossCharge);
  return {
    lateHours: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
