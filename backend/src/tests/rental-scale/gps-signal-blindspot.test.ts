import { evaluateGpsSignalBlindspot } from '../../modules/rental-scale/gps-signal-blindspot';

describe('evaluateGpsSignalBlindspot', () => {
  it('classifies NORMAL, WARNING (>= 30), and CRITICAL (>= 90) mins', () => {
    expect(evaluateGpsSignalBlindspot(18.0).severity).toBe('NORMAL');
    expect(evaluateGpsSignalBlindspot(60.0).severity).toBe('WARNING');
    const crit = evaluateGpsSignalBlindspot(108.0);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateGpsSignalBlindspot(-1)).toThrow('offlineMins');
  });
});
