export interface NightCurfewPickupBill {
  dispatches: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Bills midnight staff standby surcharge past 0 free night dispatches.
 */
export function calculateNightCurfewPickup(units: number, customRate = 400): NightCurfewPickupBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('dispatches and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 0).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 18 / 100)).toFixed(2));
  const cappedTotal = grossCharge;
  return {
    dispatches: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
