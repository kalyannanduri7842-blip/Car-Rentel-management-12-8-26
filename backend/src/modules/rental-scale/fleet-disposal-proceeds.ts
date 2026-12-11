export interface FleetDisposalProceedsSplit {
  reconditioningCostInr: number;
  auctionCommissionInr: number;
  netSalvageEquityInr: number;
}

/**
 * Allocates used-fleet remarketing proceeds across prep, auction fee, and net equity.
 */
export function allocateFleetDisposalProceeds(grossAmount: number): FleetDisposalProceedsSplit {
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    throw new Error('grossAmount must be non-negative');
  }
  const reconditioningCostInr = Number((grossAmount * (6 / 100)).toFixed(2));
  const auctionCommissionInr = Number((grossAmount * (4 / 100)).toFixed(2));
  const netSalvageEquityInr = Number(Math.max(0, grossAmount - reconditioningCostInr - auctionCommissionInr).toFixed(2));
  return { reconditioningCostInr, auctionCommissionInr, netSalvageEquityInr };
}
