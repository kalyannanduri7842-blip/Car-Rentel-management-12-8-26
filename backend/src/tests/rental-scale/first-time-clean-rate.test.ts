import { computeFirstTimeCleanRate } from '../../modules/rental-scale/first-time-clean-rate';

describe('computeFirstTimeCleanRate', () => {
  it('computes ratio KPI against 95% SLA benchmark', () => {
    expect(computeFirstTimeCleanRate(99, 100).meetsTarget).toBe(true);
    expect(computeFirstTimeCleanRate(87, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeFirstTimeCleanRate(10, 0)).toThrow('totalInspected');
  });
});
