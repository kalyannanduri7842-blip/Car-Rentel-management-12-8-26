import { allocateDamageSettlementSplit } from '../../modules/rental-scale/damage-settlement-split';

describe('allocateDamageSettlementSplit', () => {
  it('allocates 78%/12% and residual cleanly with penny-exact sum', () => {
    expect(allocateDamageSettlementSplit(1000)).toEqual({
      bodyshopPayoutInr: 780.0,
      towingRecoveryInr: 120.0,
      adminHandlingInr: 100.0,
    });
  });

  it('rejects negative gross amount', () => {
    expect(() => allocateDamageSettlementSplit(-1)).toThrow('grossAmount');
  });
});
