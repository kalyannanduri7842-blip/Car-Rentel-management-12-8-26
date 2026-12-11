import { computeEvFleetShareKpi } from '../../modules/rental-scale/ev-fleet-share-kpi';

describe('computeEvFleetShareKpi', () => {
  it('computes ratio KPI against 25% SLA benchmark', () => {
    expect(computeEvFleetShareKpi(29, 100).meetsTarget).toBe(true);
    expect(computeEvFleetShareKpi(17, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeEvFleetShareKpi(10, 0)).toThrow('totalTrips');
  });
});
