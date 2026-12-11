export interface EvEnergyBudgetSplitSplit {
  baseEnergyInr: number;
  demandChargeInr: number;
  utilityTaxInr: number;
}

/**
 * Splits depot EV kWh electricity costs across base energy, demand, and tax.
 */
export function allocateEvEnergyBudgetSplit(grossAmount: number): EvEnergyBudgetSplitSplit {
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    throw new Error('grossAmount must be non-negative');
  }
  const baseEnergyInr = Number((grossAmount * (68 / 100)).toFixed(2));
  const demandChargeInr = Number((grossAmount * (22 / 100)).toFixed(2));
  const utilityTaxInr = Number(Math.max(0, grossAmount - baseEnergyInr - demandChargeInr).toFixed(2));
  return { baseEnergyInr, demandChargeInr, utilityTaxInr };
}
