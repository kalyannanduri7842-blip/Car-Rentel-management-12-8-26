export interface CrossBorderNepalBill {
  permits: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Charges cross-border documentation handling past 0 free entries.
 */
export function calculateCrossBorderNepal(units: number, customRate = 1200): CrossBorderNepalBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('permits and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 0).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 18 / 100)).toFixed(2));
  const cappedTotal = grossCharge;
  return {
    permits: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
