import { computeOnTimeHandoverSla } from '../../modules/rental-scale/on-time-handover-sla';

describe('computeOnTimeHandoverSla', () => {
  it('computes ratio KPI against 92% SLA benchmark', () => {
    expect(computeOnTimeHandoverSla(96, 100).meetsTarget).toBe(true);
    expect(computeOnTimeHandoverSla(84, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeOnTimeHandoverSla(10, 0)).toThrow('totalHandovers');
  });
});
