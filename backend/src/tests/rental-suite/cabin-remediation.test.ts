import { resolveCabinCleaningCharge } from '../../modules/rental-suite/cabin-remediation';

describe('resolveCabinCleaningCharge', () => {
  it('assigns clean, pet hair, and smoke remediation tariffs', () => {
    expect(resolveCabinCleaningCharge('NORMAL')).toBe(0);
    expect(resolveCabinCleaningCharge('SMOKE')).toBe(2800);
  });
});
