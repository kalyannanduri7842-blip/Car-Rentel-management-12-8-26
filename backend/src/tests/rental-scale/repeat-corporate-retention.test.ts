import { computeRepeatCorporateRetention } from '../../modules/rental-scale/repeat-corporate-retention';

describe('computeRepeatCorporateRetention', () => {
  it('computes ratio KPI against 85% SLA benchmark', () => {
    expect(computeRepeatCorporateRetention(89, 100).meetsTarget).toBe(true);
    expect(computeRepeatCorporateRetention(77, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeRepeatCorporateRetention(10, 0)).toThrow('priorClients');
  });
});
