import { computeAirportFee } from '../../modules/rental-suite/airport-concession-fee';

describe('computeAirportFee', () => {
  it('caps concession fee at INR 1500 for airport pickups', () => {
    expect(computeAirportFee(8000, false)).toBe(0);
    expect(computeAirportFee(25000, true)).toBe(1680);
  });
});
