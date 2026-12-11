export interface AirportRevenueShareSplit {
  airportRoyaltyInr: number;
  branchOpsInr: number;
  netContributionInr: number;
}

/**
 * Splits airport counter collections across authority royalty, branch ops, and margin.
 */
export function allocateAirportRevenueShare(grossAmount: number): AirportRevenueShareSplit {
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    throw new Error('grossAmount must be non-negative');
  }
  const airportRoyaltyInr = Number((grossAmount * (11 / 100)).toFixed(2));
  const branchOpsInr = Number((grossAmount * (29 / 100)).toFixed(2));
  const netContributionInr = Number(Math.max(0, grossAmount - airportRoyaltyInr - branchOpsInr).toFixed(2));
  return { airportRoyaltyInr, branchOpsInr, netContributionInr };
}
