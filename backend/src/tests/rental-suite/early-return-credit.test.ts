import { computeEarlyReturnCredit } from '../../modules/rental-suite/early-return-credit';

describe('computeEarlyReturnCredit', () => {
  it('credits 75% of full unused days cleanly', () => {
    expect(computeEarlyReturnCredit(7, 4, 2000)).toBe(4500);
    expect(computeEarlyReturnCredit(4, 3.5, 2000)).toBe(0);
  });
});
