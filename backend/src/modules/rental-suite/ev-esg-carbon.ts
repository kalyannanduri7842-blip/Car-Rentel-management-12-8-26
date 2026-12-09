/**
 * Calculates avoided kilograms of CO2 tailpipe emissions for EV rental distance driven.
 */
export function estimateEvCo2SavedKg(evKmDriven: number): number {
  if (evKmDriven < 0) throw new Error('evKmDriven cannot be negative');
  return Number((evKmDriven * 0.145).toFixed(2));
}
