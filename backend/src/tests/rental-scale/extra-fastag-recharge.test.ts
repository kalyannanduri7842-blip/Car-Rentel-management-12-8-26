import { calculateExtraFastagRecharge } from '../../modules/rental-scale/extra-fastag-recharge';

describe('calculateExtraFastagRecharge', () => {
  it('waives allowance up to 200 and calculates billable overage', () => {
    expect(calculateExtraFastagRecharge(200).netPayable).toBe(0);
    const billed = calculateExtraFastagRecharge(210);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(10.5);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateExtraFastagRecharge(-5)).toThrow('tollSpentInr');
  });
});
