import { calculatePriorityCurbsideMeet } from '../../modules/rental-scale/priority-curbside-meet';

describe('calculatePriorityCurbsideMeet', () => {
  it('waives allowance up to 0 and calculates billable overage', () => {
    expect(calculatePriorityCurbsideMeet(0).netPayable).toBe(0);
    const billed = calculatePriorityCurbsideMeet(10);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(6490.0);
  });

  it('guards against negative inputs', () => {
    expect(() => calculatePriorityCurbsideMeet(-5)).toThrow('bookings');
  });
});
