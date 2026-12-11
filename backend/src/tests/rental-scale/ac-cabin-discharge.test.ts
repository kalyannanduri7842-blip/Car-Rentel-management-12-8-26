import { evaluateAcCabinDischarge } from '../../modules/rental-scale/ac-cabin-discharge';

describe('evaluateAcCabinDischarge', () => {
  it('classifies NORMAL, WARNING (>= 11), and CRITICAL (>= 15) C', () => {
    expect(evaluateAcCabinDischarge(6.6).severity).toBe('NORMAL');
    expect(evaluateAcCabinDischarge(13.0).severity).toBe('WARNING');
    const crit = evaluateAcCabinDischarge(18.0);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateAcCabinDischarge(-1)).toThrow('ventTempC');
  });
});
