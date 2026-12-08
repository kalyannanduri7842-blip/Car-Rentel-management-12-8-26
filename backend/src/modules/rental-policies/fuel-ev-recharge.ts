export interface EnergyShortfallCharge {
  shortfallPct: number;
  refuelCostInr: number;
  serviceAdminFee: number;
  totalChargeInr: number;
}

/**
 * Calculates fuel/EV recharge shortfall fee with 5% gauge tolerance and INR 250 pump handling surcharge.
 */
export function computeFuelOrEvShortfall(
  checkoutPct: number,
  checkinPct: number,
  tankOrBatteryCapacityUnits: number,
  unitPriceInr: number
): EnergyShortfallCharge {
  if (checkoutPct < 0 || checkoutPct > 100 || checkinPct < 0 || checkinPct > 100) {
    throw new Error('Energy percentage must be within [0, 100]');
  }
  const rawShortfall = checkoutPct - checkinPct;
  if (rawShortfall <= 5) {
    return { shortfallPct: 0, refuelCostInr: 0, serviceAdminFee: 0, totalChargeInr: 0 };
  }
  const missingUnits = (rawShortfall / 100) * tankOrBatteryCapacityUnits;
  const refuelCostInr = Number((missingUnits * unitPriceInr).toFixed(2));
  const serviceAdminFee = 250;
  return {
    shortfallPct: Number(rawShortfall.toFixed(1)),
    refuelCostInr,
    serviceAdminFee,
    totalChargeInr: Number((refuelCostInr + serviceAdminFee).toFixed(2)),
  };
}
