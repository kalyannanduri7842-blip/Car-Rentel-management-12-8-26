import { calculateParkingCitationAdmin } from '../../modules/rental-scale/parking-citation-admin';

describe('calculateParkingCitationAdmin', () => {
  it('waives allowance up to 0 and calculates billable overage', () => {
    expect(calculateParkingCitationAdmin(0).netPayable).toBe(0);
    const billed = calculateParkingCitationAdmin(10);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(4130.0);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateParkingCitationAdmin(-5)).toThrow('challans');
  });
});
