export interface OnTimeHandoverSlaKpi {
  onTimeCount: number;
  totalHandovers: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Measures percentage of reservations handed over within 15m of slot.
 */
export function computeOnTimeHandoverSla(onTimeCount: number, totalHandovers: number): OnTimeHandoverSlaKpi {
  if (onTimeCount < 0 || totalHandovers <= 0) {
    throw new Error('onTimeCount must be non-negative and totalHandovers strictly positive');
  }
  const ratePct = Number(((onTimeCount / totalHandovers) * 100).toFixed(2));
  return {
    onTimeCount,
    totalHandovers,
    ratePct,
    meetsTarget: ratePct >= 92,
  };
}
