export interface GpsGeofenceComplianceKpi {
  compliantTrips: number;
  totalTrips: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Measures percentage of trips staying strictly inside permitted geofences.
 */
export function computeGpsGeofenceCompliance(compliantTrips: number, totalTrips: number): GpsGeofenceComplianceKpi {
  if (compliantTrips < 0 || totalTrips <= 0) {
    throw new Error('compliantTrips must be non-negative and totalTrips strictly positive');
  }
  const ratePct = Number(((compliantTrips / totalTrips) * 100).toFixed(2));
  return {
    compliantTrips,
    totalTrips,
    ratePct,
    meetsTarget: ratePct >= 96,
  };
}
