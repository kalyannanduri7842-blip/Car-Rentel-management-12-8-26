import { calculateEvFastIdleBlocking } from '../../modules/rental-scale/ev-fast-idle-blocking';

describe('calculateEvFastIdleBlocking', () => {
  it('waives allowance up to 10 and calculates billable overage', () => {
    expect(calculateEvFastIdleBlocking(10).netPayable).toBe(0);
    const billed = calculateEvFastIdleBlocking(20);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(295.0);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateEvFastIdleBlocking(-5)).toThrow('idleMinutes');
  });
});
