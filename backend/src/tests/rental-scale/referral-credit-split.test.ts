import { allocateReferralCreditSplit } from '../../modules/rental-scale/referral-credit-split';

describe('allocateReferralCreditSplit', () => {
  it('allocates 50%/40% and residual cleanly with penny-exact sum', () => {
    expect(allocateReferralCreditSplit(1000)).toEqual({
      referrerRewardInr: 500.0,
      refereeDiscountInr: 400.0,
      programFeeInr: 100.0,
    });
  });

  it('rejects negative gross amount', () => {
    expect(() => allocateReferralCreditSplit(-1)).toThrow('grossAmount');
  });
});
