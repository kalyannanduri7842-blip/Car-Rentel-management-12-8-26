import { checkDriverAgeRule } from '../../modules/rental-suite/driver-age-rules';

describe('checkDriverAgeRule', () => {
  it('applies young-driver fee under 25 and enforces 28+ on exotic fleet', () => {
    expect(checkDriverAgeRule(22, 2, 'STANDARD')).toEqual({ eligible: true, youngDriverDailyFee: 350 });
    expect(checkDriverAgeRule(26, 6, 'EXOTIC').eligible).toBe(false);
  });
});
