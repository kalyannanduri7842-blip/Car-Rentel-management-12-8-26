import { computeRsaResponseSla } from '../../modules/rental-scale/rsa-response-sla';

describe('computeRsaResponseSla', () => {
  it('computes ratio KPI against 90% SLA benchmark', () => {
    expect(computeRsaResponseSla(94, 100).meetsTarget).toBe(true);
    expect(computeRsaResponseSla(82, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeRsaResponseSla(10, 0)).toThrow('totalRsaTickets');
  });
});
