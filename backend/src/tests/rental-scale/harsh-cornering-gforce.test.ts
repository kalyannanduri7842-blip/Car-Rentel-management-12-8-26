import { evaluateHarshCorneringGforce } from '../../modules/rental-scale/harsh-cornering-gforce';

describe('evaluateHarshCorneringGforce', () => {
  it('classifies NORMAL, WARNING (>= 0.45), and CRITICAL (>= 0.7) G', () => {
    expect(evaluateHarshCorneringGforce(0.27).severity).toBe('NORMAL');
    expect(evaluateHarshCorneringGforce(0.57).severity).toBe('WARNING');
    const crit = evaluateHarshCorneringGforce(0.84);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateHarshCorneringGforce(-1)).toThrow('lateralG');
  });
});
