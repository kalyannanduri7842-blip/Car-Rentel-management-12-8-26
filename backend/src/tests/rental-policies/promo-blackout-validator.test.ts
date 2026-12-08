import { evaluatePromoCoupon } from '../../modules/rental-policies/promo-blackout-validator';

describe('evaluatePromoCoupon', () => {
  it('blocks peak holiday blackout dates and caps max discount otherwise', () => {
    const blocked = evaluatePromoCoupon({
      bookingAmount: 10000,
      pickupDateYmd: '2026-12-31',
      blackoutDatesYmd: ['2026-12-25', '2026-12-31'],
      discountPct: 20,
      maxDiscountInr: 1200,
      minSpendInr: 3000,
    });
    expect(blocked.valid).toBe(false);

    const applied = evaluatePromoCoupon({
      bookingAmount: 10000,
      pickupDateYmd: '2026-12-15',
      blackoutDatesYmd: ['2026-12-25'],
      discountPct: 20,
      maxDiscountInr: 1200,
      minSpendInr: 3000,
    });
    expect(applied.valid).toBe(true);
    expect(applied.discountInr).toBe(1200);
  });
});
