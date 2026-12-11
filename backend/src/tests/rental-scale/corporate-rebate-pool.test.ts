import { allocateCorporateRebatePool } from '../../modules/rental-scale/corporate-rebate-pool';

describe('allocateCorporateRebatePool', () => {
  it('allocates 8%/7% and residual cleanly with penny-exact sum', () => {
    expect(allocateCorporateRebatePool(1000)).toEqual({
      volumeRebateAccrualInr: 80.0,
      accountMgmtInr: 70.0,
      netEnterpriseRevInr: 850.0,
    });
  });

  it('rejects negative gross amount', () => {
    expect(() => allocateCorporateRebatePool(-1)).toThrow('grossAmount');
  });
});
