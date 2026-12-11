import { computeUpsellCdwAttach } from '../../modules/rental-scale/upsell-cdw-attach';

describe('computeUpsellCdwAttach', () => {
  it('computes ratio KPI against 45% SLA benchmark', () => {
    expect(computeUpsellCdwAttach(49, 100).meetsTarget).toBe(true);
    expect(computeUpsellCdwAttach(37, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeUpsellCdwAttach(10, 0)).toThrow('eligibleBookings');
  });
});
