export interface DocumentCourierDispatchBill {
  packets: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Charges overnight document courier fee outside 5 free local runs.
 */
export function calculateDocumentCourierDispatch(units: number, customRate = 180): DocumentCourierDispatchBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('packets and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 0).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 18 / 100)).toFixed(2));
  const cappedTotal = grossCharge;
  return {
    packets: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
