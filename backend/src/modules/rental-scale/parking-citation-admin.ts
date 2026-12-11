export interface ParkingCitationAdminBill {
  challans: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Bills citation admin fee per traffic challan beyond 0 included notices.
 */
export function calculateParkingCitationAdmin(units: number, customRate = 350): ParkingCitationAdminBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('challans and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 0).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 18 / 100)).toFixed(2));
  const cappedTotal = grossCharge;
  return {
    challans: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
