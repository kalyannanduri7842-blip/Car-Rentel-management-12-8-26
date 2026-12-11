import { calculateCrossBorderNepal } from '../../modules/rental-scale/cross-border-nepal';

describe('calculateCrossBorderNepal', () => {
  it('waives allowance up to 0 and calculates billable overage', () => {
    expect(calculateCrossBorderNepal(0).netPayable).toBe(0);
    const billed = calculateCrossBorderNepal(10);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(14160.0);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateCrossBorderNepal(-5)).toThrow('permits');
  });
});
