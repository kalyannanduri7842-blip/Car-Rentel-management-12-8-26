export interface UnscheduledDowntimePctKpi {
  breakdownHours: number;
  totalFleetHours: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Measures non-preventive workshop hours vs scheduled fleet hours.
 */
export function computeUnscheduledDowntimePct(breakdownHours: number, totalFleetHours: number): UnscheduledDowntimePctKpi {
  if (breakdownHours < 0 || totalFleetHours <= 0) {
    throw new Error('breakdownHours must be non-negative and totalFleetHours strictly positive');
  }
  const ratePct = Number(((breakdownHours / totalFleetHours) * 100).toFixed(2));
  return {
    breakdownHours,
    totalFleetHours,
    ratePct,
    meetsTarget: ratePct <= 4,
  };
}
