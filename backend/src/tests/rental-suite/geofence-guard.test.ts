import { checkHubGeofence } from '../../modules/rental-suite/geofence-guard';

describe('checkHubGeofence', () => {
  it('classifies perimeter warning vs critical excursions', () => {
    expect(checkHubGeofence(80, 100)).toBe('INSIDE');
    expect(checkHubGeofence(110, 100)).toBe('WARN');
    expect(checkHubGeofence(130, 100)).toBe('CRITICAL');
  });
});
