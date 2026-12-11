export interface ValetFuelServiceBill {
  litersShort: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Bills refueling service fee per liter missing past 2L grace volume.
 */
export function calculateValetFuelService(units: number, customRate = 115): ValetFuelServiceBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('litersShort and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 2).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 5 / 100)).toFixed(2));
  const cappedTotal = grossCharge;
  return {
    litersShort: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
