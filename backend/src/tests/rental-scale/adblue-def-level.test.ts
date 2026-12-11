import { evaluateAdblueDefLevel } from '../../modules/rental-scale/adblue-def-level';

describe('evaluateAdblueDefLevel', () => {
  it('classifies NORMAL, WARNING (<= 18), and CRITICAL (<= 8) %', () => {
    expect(evaluateAdblueDefLevel(25.2).severity).toBe('NORMAL');
    expect(evaluateAdblueDefLevel(13.0).severity).toBe('WARNING');
    const crit = evaluateAdblueDefLevel(5.6);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateAdblueDefLevel(-1)).toThrow('defLevelPct');
  });
});
