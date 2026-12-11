import { computeUnscheduledDowntimePct } from '../../modules/rental-scale/unscheduled-downtime-pct';

describe('computeUnscheduledDowntimePct', () => {
  it('computes ratio KPI against 4% SLA benchmark', () => {
    expect(computeUnscheduledDowntimePct(2.0, 100).meetsTarget).toBe(true);
    expect(computeUnscheduledDowntimePct(10, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeUnscheduledDowntimePct(10, 0)).toThrow('totalFleetHours');
  });
});
