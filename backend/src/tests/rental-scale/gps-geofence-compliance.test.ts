import { computeGpsGeofenceCompliance } from '../../modules/rental-scale/gps-geofence-compliance';

describe('computeGpsGeofenceCompliance', () => {
  it('computes ratio KPI against 96% SLA benchmark', () => {
    expect(computeGpsGeofenceCompliance(100.0, 100).meetsTarget).toBe(true);
    expect(computeGpsGeofenceCompliance(88, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeGpsGeofenceCompliance(10, 0)).toThrow('totalTrips');
  });
});
