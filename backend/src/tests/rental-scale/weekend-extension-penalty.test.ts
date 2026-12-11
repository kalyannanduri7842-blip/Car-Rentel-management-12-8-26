import { calculateWeekendExtensionPenalty } from '../../modules/rental-scale/weekend-extension-penalty';

describe('calculateWeekendExtensionPenalty', () => {
  it('waives allowance up to 1 and calculates billable overage', () => {
    expect(calculateWeekendExtensionPenalty(1).netPayable).toBe(0);
    const billed = calculateWeekendExtensionPenalty(11);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(4500);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateWeekendExtensionPenalty(-5)).toThrow('lateHours');
  });
});
