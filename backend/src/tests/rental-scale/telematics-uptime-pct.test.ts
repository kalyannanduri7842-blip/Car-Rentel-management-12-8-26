import { computeTelematicsUptimePct } from '../../modules/rental-scale/telematics-uptime-pct';

describe('computeTelematicsUptimePct', () => {
  it('computes ratio KPI against 97% SLA benchmark', () => {
    expect(computeTelematicsUptimePct(100.0, 100).meetsTarget).toBe(true);
    expect(computeTelematicsUptimePct(89, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeTelematicsUptimePct(10, 0)).toThrow('enrolledFleet');
  });
});
