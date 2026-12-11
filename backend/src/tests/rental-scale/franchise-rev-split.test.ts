import { allocateFranchiseRevSplit } from '../../modules/rental-scale/franchise-rev-split';

describe('allocateFranchiseRevSplit', () => {
  it('allocates 72%/18% and residual cleanly with penny-exact sum', () => {
    expect(allocateFranchiseRevSplit(1000)).toEqual({
      partnerShareInr: 720.0,
      platformFeeInr: 180.0,
      insuranceReserveInr: 100.0,
    });
  });

  it('rejects negative gross amount', () => {
    expect(() => allocateFranchiseRevSplit(-1)).toThrow('grossAmount');
  });
});
