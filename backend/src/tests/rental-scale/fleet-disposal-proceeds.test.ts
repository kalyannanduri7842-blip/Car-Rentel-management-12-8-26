import { allocateFleetDisposalProceeds } from '../../modules/rental-scale/fleet-disposal-proceeds';

describe('allocateFleetDisposalProceeds', () => {
  it('allocates 6%/4% and residual cleanly with penny-exact sum', () => {
    expect(allocateFleetDisposalProceeds(1000)).toEqual({
      reconditioningCostInr: 60.0,
      auctionCommissionInr: 40.0,
      netSalvageEquityInr: 900.0,
    });
  });

  it('rejects negative gross amount', () => {
    expect(() => allocateFleetDisposalProceeds(-1)).toThrow('grossAmount');
  });
});
