import { calculateOneWayDropFee } from '../../modules/rental-policies/oneway-drop-fee';

describe('calculateOneWayDropFee', () => {
  it('returns 0 for same branch, flat fee intra-city, and per-km inter-city', () => {
    expect(calculateOneWayDropFee('HYD-01', 'HYD-01', 0, true)).toBe(0);
    expect(calculateOneWayDropFee('HYD-01', 'HYD-02', 22, true)).toBe(450);
    expect(calculateOneWayDropFee('HYD-01', 'BLR-01', 500, false)).toBe(7600);
  });
});
