import { computeFuelReconciliationAcc } from '../../modules/rental-scale/fuel-reconciliation-acc';

describe('computeFuelReconciliationAcc', () => {
  it('computes ratio KPI against 94% SLA benchmark', () => {
    expect(computeFuelReconciliationAcc(98, 100).meetsTarget).toBe(true);
    expect(computeFuelReconciliationAcc(86, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeFuelReconciliationAcc(10, 0)).toThrow('auditedReturns');
  });
});
