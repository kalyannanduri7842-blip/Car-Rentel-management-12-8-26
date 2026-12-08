import { computeFuelOrEvShortfall } from '../../modules/rental-policies/fuel-ev-recharge';

describe('computeFuelOrEvShortfall', () => {
  it('waives negligible <= 5% gauge variance', () => {
    expect(computeFuelOrEvShortfall(80, 76, 50, 100).totalChargeInr).toBe(0);
  });

  it('bills missing fuel liters plus INR 250 handling fee', () => {
    const res = computeFuelOrEvShortfall(100, 60, 50, 100);
    expect(res.refuelCostInr).toBe(2000);
    expect(res.totalChargeInr).toBe(2250);
  });
});
