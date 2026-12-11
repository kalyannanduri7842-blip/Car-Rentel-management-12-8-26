export interface FirstTimeCleanRateKpi {
  firstPassCount: number;
  totalInspected: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Tracks percentage of vehicles passing turnaround QC without rework.
 */
export function computeFirstTimeCleanRate(firstPassCount: number, totalInspected: number): FirstTimeCleanRateKpi {
  if (firstPassCount < 0 || totalInspected <= 0) {
    throw new Error('firstPassCount must be non-negative and totalInspected strictly positive');
  }
  const ratePct = Number(((firstPassCount / totalInspected) * 100).toFixed(2));
  return {
    firstPassCount,
    totalInspected,
    ratePct,
    meetsTarget: ratePct >= 95,
  };
}
