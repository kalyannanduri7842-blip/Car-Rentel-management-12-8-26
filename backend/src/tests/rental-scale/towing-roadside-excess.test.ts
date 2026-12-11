import { calculateTowingRoadsideExcess } from '../../modules/rental-scale/towing-roadside-excess';

describe('calculateTowingRoadsideExcess', () => {
  it('waives allowance up to 15 and calculates billable overage', () => {
    expect(calculateTowingRoadsideExcess(15).netPayable).toBe(0);
    const billed = calculateTowingRoadsideExcess(25);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(649.0);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateTowingRoadsideExcess(-5)).toThrow('distanceKm');
  });
});
