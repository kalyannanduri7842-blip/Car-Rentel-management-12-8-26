import { allocateHolidaySurgePool } from '../../modules/rental-scale/holiday-surge-pool';

describe('allocateHolidaySurgePool', () => {
  it('allocates 40%/20% and residual cleanly with penny-exact sum', () => {
    expect(allocateHolidaySurgePool(1000)).toEqual({
      staffBonusInr: 400.0,
      wearReserveInr: 200.0,
      surgeProfitInr: 400.0,
    });
  });

  it('rejects negative gross amount', () => {
    expect(() => allocateHolidaySurgePool(-1)).toThrow('grossAmount');
  });
});
