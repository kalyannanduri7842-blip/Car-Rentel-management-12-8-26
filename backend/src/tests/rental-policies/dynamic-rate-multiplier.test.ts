import { computeDynamicDailyRate } from '../../modules/rental-policies/dynamic-rate-multiplier';

describe('computeDynamicDailyRate', () => {
  it('stacks weekend and high occupancy uplifts cleanly', () => {
    expect(computeDynamicDailyRate(2000, true, 90)).toEqual({
      baseDailyRate: 2000,
      appliedMultiplier: 1.35,
      adjustedDailyRate: 2700,
    });
  });

  it('keeps base rate on quiet weekdays', () => {
    expect(computeDynamicDailyRate(2000, false, 45).adjustedDailyRate).toBe(2000);
  });
});
