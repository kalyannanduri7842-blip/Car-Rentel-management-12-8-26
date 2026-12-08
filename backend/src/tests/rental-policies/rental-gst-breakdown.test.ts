import { computeRentalGstBreakdown } from '../../modules/rental-policies/rental-gst-breakdown';

describe('computeRentalGstBreakdown', () => {
  it('applies 5% SAC 996601 for fuel-inclusive chauffeur contracts', () => {
    const res = computeRentalGstBreakdown(10000, true);
    expect(res.sacCode).toBe('996601');
    expect(res.cgstAmount).toBe(250);
    expect(res.grandTotal).toBe(10500);
  });

  it('applies 18% SAC 997311 for self-drive rentals', () => {
    expect(computeRentalGstBreakdown(10000, false).totalTaxAmount).toBe(1800);
  });
});
