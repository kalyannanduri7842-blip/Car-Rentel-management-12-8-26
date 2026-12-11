export interface SnowChainHireBill {
  days: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Prices snow-chain safety kit rentals beyond 2 included mountain days.
 */
export function calculateSnowChainHire(units: number, customRate = 300): SnowChainHireBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('days and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 2).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 18 / 100)).toFixed(2));
  const cappedTotal = grossCharge;
  return {
    days: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
