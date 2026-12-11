export interface RoofCarrierRentalBill {
  days: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Bills roof-box rental beyond 1 complimentary day on tour packages.
 */
export function calculateRoofCarrierRental(units: number, customRate = 350): RoofCarrierRentalBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('days and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 1).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 18 / 100)).toFixed(2));
  const cappedTotal = Math.min(3500, grossCharge);
  return {
    days: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
