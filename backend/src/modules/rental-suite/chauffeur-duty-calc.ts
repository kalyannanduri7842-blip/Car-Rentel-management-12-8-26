/**
 * Computes chauffeur daily duty total with 8-hour standard shift, overtime hours, and night batta.
 */
export function computeChauffeurShiftCost(dutyHours: number, nightCount: number, baseFee = 1400): number {
  const otHours = Math.max(0, Math.ceil(dutyHours - 8));
  return baseFee + otHours * 180 + nightCount * 450;
}
