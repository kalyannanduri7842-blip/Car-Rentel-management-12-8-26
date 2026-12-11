export interface InfantIsoFixHireBill {
  days: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Computes infant car seat rental fees capped cleanly at INR 3000.
 */
export function calculateInfantIsoFixHire(units: number, customRate = 300): InfantIsoFixHireBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('days and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 0).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 18 / 100)).toFixed(2));
  const cappedTotal = Math.min(3000, grossCharge);
  return {
    days: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
