import { hasCriticalTyrePressureDrop } from '../../modules/rental-suite/tpms-safety-check';

describe('hasCriticalTyrePressureDrop', () => {
  it('flags critical underinflation dropping below 80% of spec PSI', () => {
    expect(hasCriticalTyrePressureDrop(35, [34, 33, 26, 35])).toBe(true);
    expect(hasCriticalTyrePressureDrop(35, [34, 33, 32, 35])).toBe(false);
  });
});
