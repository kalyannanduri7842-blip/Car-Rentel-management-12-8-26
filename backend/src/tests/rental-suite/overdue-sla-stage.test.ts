import { resolveOverdueEscalation } from '../../modules/rental-suite/overdue-sla-stage';

describe('resolveOverdueEscalation', () => {
  it('escalates overdue returns across SLA windows', () => {
    expect(resolveOverdueEscalation(15)).toBe('GRACE');
    expect(resolveOverdueEscalation(120)).toBe('REMINDER');
    expect(resolveOverdueEscalation(800)).toBe('IMMOBILIZE');
  });
});
