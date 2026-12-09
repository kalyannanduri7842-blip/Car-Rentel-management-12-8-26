import { canWaiveCorporateHold } from '../../modules/rental-suite/corporate-credit-waiver';

describe('canWaiveCorporateHold', () => {
  it('approves waiver only for active accounts within credit ceiling', () => {
    expect(canWaiveCorporateHold(100000, 40000, 25000, true)).toBe(true);
    expect(canWaiveCorporateHold(100000, 90000, 25000, true)).toBe(false);
  });
});
