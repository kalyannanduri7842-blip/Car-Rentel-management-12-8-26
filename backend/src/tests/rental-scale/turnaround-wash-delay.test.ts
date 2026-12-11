import { evaluateTurnaroundWashDelay } from '../../modules/rental-scale/turnaround-wash-delay';

describe('evaluateTurnaroundWashDelay', () => {
  it('classifies NORMAL, WARNING (>= 45), and CRITICAL (>= 90) mins', () => {
    expect(evaluateTurnaroundWashDelay(27.0).severity).toBe('NORMAL');
    expect(evaluateTurnaroundWashDelay(67.5).severity).toBe('WARNING');
    const crit = evaluateTurnaroundWashDelay(108.0);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateTurnaroundWashDelay(-1)).toThrow('washDelayMins');
  });
});
