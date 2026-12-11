export interface ExtraFastagRechargeBill {
  tollSpentInr: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Bills prepaid FASTag top-up recovery beyond INR 200 complimentary credit.
 */
export function calculateExtraFastagRecharge(units: number, customRate = 1): ExtraFastagRechargeBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('tollSpentInr and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 200).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 5 / 100)).toFixed(2));
  const cappedTotal = grossCharge;
  return {
    tollSpentInr: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
