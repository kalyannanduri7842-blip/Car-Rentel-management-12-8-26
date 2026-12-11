export interface PetCabinAddonBill {
  days: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Charges pet sanitization surcharge beyond 0 free days plus 18% GST.
 */
export function calculatePetCabinAddon(units: number, customRate = 250): PetCabinAddonBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('days and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 0).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 18 / 100)).toFixed(2));
  const cappedTotal = Math.min(2500, grossCharge);
  return {
    days: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
