export interface HolidaySurgePoolSplit {
  staffBonusInr: number;
  wearReserveInr: number;
  surgeProfitInr: number;
}

/**
 * Allocates surge surcharge into standby bonus, extra wear reserve, and profit.
 */
export function allocateHolidaySurgePool(grossAmount: number): HolidaySurgePoolSplit {
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    throw new Error('grossAmount must be non-negative');
  }
  const staffBonusInr = Number((grossAmount * (40 / 100)).toFixed(2));
  const wearReserveInr = Number((grossAmount * (20 / 100)).toFixed(2));
  const surgeProfitInr = Number(Math.max(0, grossAmount - staffBonusInr - wearReserveInr).toFixed(2));
  return { staffBonusInr, wearReserveInr, surgeProfitInr };
}
