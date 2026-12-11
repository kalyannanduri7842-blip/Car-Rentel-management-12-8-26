import { allocateChauffeurPayoutSplit } from '../../modules/rental-scale/chauffeur-payout-split';

describe('allocateChauffeurPayoutSplit', () => {
  it('allocates 65%/20% and residual cleanly with penny-exact sum', () => {
    expect(allocateChauffeurPayoutSplit(1000)).toEqual({
      driverWageInr: 650.0,
      fuelAllowanceInr: 200.0,
      opsMarginInr: 150.0,
    });
  });

  it('rejects negative gross amount', () => {
    expect(() => allocateChauffeurPayoutSplit(-1)).toThrow('grossAmount');
  });
});
