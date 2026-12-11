import { computeDamageClaimRecovery } from '../../modules/rental-scale/damage-claim-recovery';

describe('computeDamageClaimRecovery', () => {
  it('computes ratio KPI against 88% SLA benchmark', () => {
    expect(computeDamageClaimRecovery(92, 100).meetsTarget).toBe(true);
    expect(computeDamageClaimRecovery(80, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeDamageClaimRecovery(10, 0)).toThrow('grossRepairInr');
  });
});
