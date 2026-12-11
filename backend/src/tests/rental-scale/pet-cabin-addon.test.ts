import { calculatePetCabinAddon } from '../../modules/rental-scale/pet-cabin-addon';

describe('calculatePetCabinAddon', () => {
  it('waives allowance up to 0 and calculates billable overage', () => {
    expect(calculatePetCabinAddon(0).netPayable).toBe(0);
    const billed = calculatePetCabinAddon(10);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(2500);
  });

  it('guards against negative inputs', () => {
    expect(() => calculatePetCabinAddon(-5)).toThrow('days');
  });
});
