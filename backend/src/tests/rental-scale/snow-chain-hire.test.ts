import { calculateSnowChainHire } from '../../modules/rental-scale/snow-chain-hire';

describe('calculateSnowChainHire', () => {
  it('waives allowance up to 2 and calculates billable overage', () => {
    expect(calculateSnowChainHire(2).netPayable).toBe(0);
    const billed = calculateSnowChainHire(12);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(3540.0);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateSnowChainHire(-5)).toThrow('days');
  });
});
