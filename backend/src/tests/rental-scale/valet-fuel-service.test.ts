import { calculateValetFuelService } from '../../modules/rental-scale/valet-fuel-service';

describe('calculateValetFuelService', () => {
  it('waives allowance up to 2 and calculates billable overage', () => {
    expect(calculateValetFuelService(2).netPayable).toBe(0);
    const billed = calculateValetFuelService(12);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(1207.5);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateValetFuelService(-5)).toThrow('litersShort');
  });
});
