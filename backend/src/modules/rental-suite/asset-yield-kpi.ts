/**
 * Computes unit monthly net yield and annualized ROI % post straight-line depreciation.
 */
export function computeAssetRoiPct(
  costInr: number,
  lifeMonths: number,
  monthlyRev: number,
  monthlyOpex: number
): number {
  if (costInr <= 0 || lifeMonths <= 0) throw new Error('Invalid vehicle asset parameters');
  const dep = costInr / lifeMonths;
  const netMonthly = monthlyRev - dep - monthlyOpex;
  return Number((((netMonthly * 12) / costInr) * 100).toFixed(2));
}
