import { computeLongTermDiscount } from '../../modules/rental-suite/progressive-discount';

describe('computeLongTermDiscount', () => {
  it('applies 10%, 15%, and 22% discounts by duration slab', () => {
    expect(computeLongTermDiscount(5, 2000)).toEqual({ discountPct: 0, netRent: 10000 });
    expect(computeLongTermDiscount(7, 2000)).toEqual({ discountPct: 10, netRent: 12600 });
    expect(computeLongTermDiscount(30, 2000)).toEqual({ discountPct: 22, netRent: 46800 });
  });
});
