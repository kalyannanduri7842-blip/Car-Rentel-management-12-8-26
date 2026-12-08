import { computeBranchUtilization } from '../../modules/rental-policies/fleet-utilization-kpi';

describe('computeBranchUtilization', () => {
  it('computes utilization band and unrealized idle loss', () => {
    const res = computeBranchUtilization(300, 210, 2400);
    expect(res.utilizationPct).toBe(70);
    expect(res.idleVehicleDays).toBe(90);
    expect(res.estimatedIdleLossInr).toBe(216000);
    expect(res.band).toBe('OPTIMAL');
  });
});
