import { computeNoshowShrinkageKpi } from '../../modules/rental-scale/noshow-shrinkage-kpi';

describe('computeNoshowShrinkageKpi', () => {
  it('computes ratio KPI against 6% SLA benchmark', () => {
    expect(computeNoshowShrinkageKpi(3.0, 100).meetsTarget).toBe(true);
    expect(computeNoshowShrinkageKpi(12, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeNoshowShrinkageKpi(10, 0)).toThrow('totalConfirmed');
  });
});
