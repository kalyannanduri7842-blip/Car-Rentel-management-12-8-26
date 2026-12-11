export interface PriorityCurbsideMeetBill {
  bookings: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Prices dedicated agent terminal meet-and-greet services.
 */
export function calculatePriorityCurbsideMeet(units: number, customRate = 550): PriorityCurbsideMeetBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('bookings and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 0).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 18 / 100)).toFixed(2));
  const cappedTotal = grossCharge;
  return {
    bookings: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
