import { allocateEvEnergyBudgetSplit } from '../../modules/rental-scale/ev-energy-budget-split';

describe('allocateEvEnergyBudgetSplit', () => {
  it('allocates 68%/22% and residual cleanly with penny-exact sum', () => {
    expect(allocateEvEnergyBudgetSplit(1000)).toEqual({
      baseEnergyInr: 680.0,
      demandChargeInr: 220.0,
      utilityTaxInr: 100.0,
    });
  });

  it('rejects negative gross amount', () => {
    expect(() => allocateEvEnergyBudgetSplit(-1)).toThrow('grossAmount');
  });
});
