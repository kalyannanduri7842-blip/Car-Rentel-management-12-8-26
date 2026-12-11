import { calculateInfantIsoFixHire } from '../../modules/rental-scale/infant-iso-fix-hire';

describe('calculateInfantIsoFixHire', () => {
  it('waives allowance up to 0 and calculates billable overage', () => {
    expect(calculateInfantIsoFixHire(0).netPayable).toBe(0);
    const billed = calculateInfantIsoFixHire(10);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(3000);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateInfantIsoFixHire(-5)).toThrow('days');
  });
});
