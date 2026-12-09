import { reconcileHoldBalance } from '../../modules/rental-suite/deposit-settlement';

describe('reconcileHoldBalance', () => {
  it('computes net deposit release and any remaining shortfall due', () => {
    expect(reconcileHoldBalance(8000, 1800)).toEqual({ refundInr: 6200, balanceOwedInr: 0 });
    expect(reconcileHoldBalance(5000, 6200)).toEqual({ refundInr: 0, balanceOwedInr: 1200 });
  });
});
