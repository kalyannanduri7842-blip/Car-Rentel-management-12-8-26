import { evaluateChargebackDisputeRatio } from '../../modules/rental-scale/chargeback-dispute-ratio';

describe('evaluateChargebackDisputeRatio', () => {
  it('classifies NORMAL, WARNING (>= 15), and CRITICAL (>= 30) %', () => {
    expect(evaluateChargebackDisputeRatio(9.0).severity).toBe('NORMAL');
    expect(evaluateChargebackDisputeRatio(22.5).severity).toBe('WARNING');
    const crit = evaluateChargebackDisputeRatio(36.0);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateChargebackDisputeRatio(-1)).toThrow('disputePct');
  });
});
