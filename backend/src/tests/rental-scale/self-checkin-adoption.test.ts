import { computeSelfCheckinAdoption } from '../../modules/rental-scale/self-checkin-adoption';

describe('computeSelfCheckinAdoption', () => {
  it('computes ratio KPI against 60% SLA benchmark', () => {
    expect(computeSelfCheckinAdoption(64, 100).meetsTarget).toBe(true);
    expect(computeSelfCheckinAdoption(52, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeSelfCheckinAdoption(10, 0)).toThrow('totalCheckins');
  });
});
