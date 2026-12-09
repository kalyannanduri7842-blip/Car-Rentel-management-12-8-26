import { calculateBookingCancellationRefund } from '../../modules/rental-suite/cancellation-policy';

describe('calculateBookingCancellationRefund', () => {
  it('applies full, 75%, 50%, and 0% refund schedule accurately', () => {
    expect(calculateBookingCancellationRefund(4000, 72)).toBe(4000);
    expect(calculateBookingCancellationRefund(4000, 24)).toBe(3000);
    expect(calculateBookingCancellationRefund(4000, 6)).toBe(2000);
    expect(calculateBookingCancellationRefund(4000, 6, true)).toBe(0);
  });
});
