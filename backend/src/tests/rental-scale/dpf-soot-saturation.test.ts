import { evaluateDpfSootSaturation } from '../../modules/rental-scale/dpf-soot-saturation';

describe('evaluateDpfSootSaturation', () => {
  it('classifies NORMAL, WARNING (>= 75), and CRITICAL (>= 92) %', () => {
    expect(evaluateDpfSootSaturation(45.0).severity).toBe('NORMAL');
    expect(evaluateDpfSootSaturation(83.5).severity).toBe('WARNING');
    const crit = evaluateDpfSootSaturation(110.4);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateDpfSootSaturation(-1)).toThrow('sootLoadPct');
  });
});
