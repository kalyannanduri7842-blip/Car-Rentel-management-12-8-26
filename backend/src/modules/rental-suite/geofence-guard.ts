/**
 * Classifies vehicle distance beyond permitted branch hub radius into warning vs critical states.
 */
export function checkHubGeofence(distanceKm: number, maxAllowedKm: number): 'INSIDE' | 'WARN' | 'CRITICAL' {
  const excess = distanceKm - maxAllowedKm;
  if (excess <= 0) return 'INSIDE';
  return excess <= 15 ? 'WARN' : 'CRITICAL';
}
