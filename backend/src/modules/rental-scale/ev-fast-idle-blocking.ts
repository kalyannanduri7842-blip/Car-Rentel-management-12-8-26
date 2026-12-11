export interface EvFastIdleBlockingBill {
  idleMinutes: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Recovers charging bay idle-fee minutes past 10-minute grace.
 */
export function calculateEvFastIdleBlocking(units: number, customRate = 25): EvFastIdleBlockingBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('idleMinutes and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 10).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 18 / 100)).toFixed(2));
  const cappedTotal = Math.min(1000, grossCharge);
  return {
    idleMinutes: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
