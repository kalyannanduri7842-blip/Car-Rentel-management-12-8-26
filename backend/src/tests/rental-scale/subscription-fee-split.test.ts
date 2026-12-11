import { allocateSubscriptionFeeSplit } from '../../modules/rental-scale/subscription-fee-split';

describe('allocateSubscriptionFeeSplit', () => {
  it('allocates 62%/22% and residual cleanly with penny-exact sum', () => {
    expect(allocateSubscriptionFeeSplit(1000)).toEqual({
      leaseAmortizationInr: 620.0,
      maintenanceFundInr: 220.0,
      insuranceAndMarginInr: 160.0,
    });
  });

  it('rejects negative gross amount', () => {
    expect(() => allocateSubscriptionFeeSplit(-1)).toThrow('grossAmount');
  });
});
