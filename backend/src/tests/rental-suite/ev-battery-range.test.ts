import { calculateEvUsableKm } from '../../modules/rental-suite/ev-battery-range';

describe('calculateEvUsableKm', () => {
  it('computes net dispatchable range with 12% safety margin', () => {
    expect(calculateEvUsableKm(400, 95, 80, 0.9)).toBe(240.8);
  });
});
