import { evaluateCabinCo2Drowsiness } from '../../modules/rental-scale/cabin-co2-drowsiness';

describe('evaluateCabinCo2Drowsiness', () => {
  it('classifies NORMAL, WARNING (>= 1200), and CRITICAL (>= 1800) PPM', () => {
    expect(evaluateCabinCo2Drowsiness(720.0).severity).toBe('NORMAL');
    expect(evaluateCabinCo2Drowsiness(1500.0).severity).toBe('WARNING');
    const crit = evaluateCabinCo2Drowsiness(2160.0);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateCabinCo2Drowsiness(-1)).toThrow('cabinCo2Ppm');
  });
});
