import { evaluateEvCellImbalance } from '../../modules/rental-scale/ev-cell-imbalance';

describe('evaluateEvCellImbalance', () => {
  it('classifies NORMAL, WARNING (>= 35), and CRITICAL (>= 65) mV', () => {
    expect(evaluateEvCellImbalance(21.0).severity).toBe('NORMAL');
    expect(evaluateEvCellImbalance(50.0).severity).toBe('WARNING');
    const crit = evaluateEvCellImbalance(78.0);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateEvCellImbalance(-1)).toThrow('cellDeltaMv');
  });
});
