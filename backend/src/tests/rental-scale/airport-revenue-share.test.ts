import { allocateAirportRevenueShare } from '../../modules/rental-scale/airport-revenue-share';

describe('allocateAirportRevenueShare', () => {
  it('allocates 11%/29% and residual cleanly with penny-exact sum', () => {
    expect(allocateAirportRevenueShare(1000)).toEqual({
      airportRoyaltyInr: 110.0,
      branchOpsInr: 290.0,
      netContributionInr: 600.0,
    });
  });

  it('rejects negative gross amount', () => {
    expect(() => allocateAirportRevenueShare(-1)).toThrow('grossAmount');
  });
});
