export interface TowingRoadsideExcessBill {
  distanceKm: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Bills roadside dispatch distance beyond 15 km complimentary zone.
 */
export function calculateTowingRoadsideExcess(units: number, customRate = 55): TowingRoadsideExcessBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('distanceKm and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 15).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 18 / 100)).toFixed(2));
  const cappedTotal = Math.min(4500, grossCharge);
  return {
    distanceKm: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
