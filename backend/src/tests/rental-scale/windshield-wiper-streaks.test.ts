import { evaluateWindshieldWiperStreaks } from '../../modules/rental-scale/windshield-wiper-streaks';

describe('evaluateWindshieldWiperStreaks', () => {
  it('classifies NORMAL, WARNING (>= 180), and CRITICAL (>= 270) days', () => {
    expect(evaluateWindshieldWiperStreaks(108.0).severity).toBe('NORMAL');
    expect(evaluateWindshieldWiperStreaks(225.0).severity).toBe('WARNING');
    const crit = evaluateWindshieldWiperStreaks(324.0);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateWindshieldWiperStreaks(-1)).toThrow('ageDays');
  });
});
