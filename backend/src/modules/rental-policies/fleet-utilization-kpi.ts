export interface BranchUtilizationReport {
  utilizationPct: number;
  idleVehicleDays: number;
  estimatedIdleLossInr: number;
  band: 'UNDERUTILIZED' | 'OPTIMAL' | 'CAPACITY_CONSTRAINED';
}

/**
 * Computes fleet utilization KPIs and unrealized idle revenue across active branch capacity.
 */
export function computeBranchUtilization(
  totalFleetDays: number,
  rentedVehicleDays: number,
  avgDailyRateInr: number
): BranchUtilizationReport {
  if (totalFleetDays <= 0 || rentedVehicleDays < 0 || rentedVehicleDays > totalFleetDays) {
    throw new Error('Invalid fleet day capacity bounds');
  }
  const utilizationPct = Number(((rentedVehicleDays / totalFleetDays) * 100).toFixed(2));
  const idleVehicleDays = totalFleetDays - rentedVehicleDays;
  const estimatedIdleLossInr = Math.round(idleVehicleDays * avgDailyRateInr);
  const band: BranchUtilizationReport['band'] =
    utilizationPct >= 85 ? 'CAPACITY_CONSTRAINED' : utilizationPct >= 60 ? 'OPTIMAL' : 'UNDERUTILIZED';

  return { utilizationPct, idleVehicleDays, estimatedIdleLossInr, band };
}
