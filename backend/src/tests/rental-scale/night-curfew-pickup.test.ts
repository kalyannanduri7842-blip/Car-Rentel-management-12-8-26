import { calculateNightCurfewPickup } from '../../modules/rental-scale/night-curfew-pickup';

describe('calculateNightCurfewPickup', () => {
  it('waives allowance up to 0 and calculates billable overage', () => {
    expect(calculateNightCurfewPickup(0).netPayable).toBe(0);
    const billed = calculateNightCurfewPickup(10);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(4720.0);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateNightCurfewPickup(-5)).toThrow('dispatches');
  });
});
