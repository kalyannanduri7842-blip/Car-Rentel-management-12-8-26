import { isTyreSetDispatchSafe } from '../../modules/rental-suite/tyre-safety-gate';

describe('isTyreSetDispatchSafe', () => {
  it('applies stricter threshold under wet-season protocol', () => {
    expect(isTyreSetDispatchSafe([4.2, 3.8, 3.0, 4.1], false)).toBe(true);
    expect(isTyreSetDispatchSafe([4.2, 3.8, 3.0, 4.1], true)).toBe(false);
  });
});
