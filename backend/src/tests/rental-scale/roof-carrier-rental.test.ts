import { calculateRoofCarrierRental } from '../../modules/rental-scale/roof-carrier-rental';

describe('calculateRoofCarrierRental', () => {
  it('waives allowance up to 1 and calculates billable overage', () => {
    expect(calculateRoofCarrierRental(1).netPayable).toBe(0);
    const billed = calculateRoofCarrierRental(11);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(3500);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateRoofCarrierRental(-5)).toThrow('days');
  });
});
